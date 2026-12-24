// Labor mit Look, geprüft ohne Bild: Strahlen durch die echte Kamera und zur Sonne (scripts/raumprobe.mjs). Sagt nichts über das Aussehen.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { raum } from "../scripts/raumprobe.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
import { buehneVon } from "../scripts/bewegungsbogen.mjs";

const NEU = ["ueberblick", "gesicht", "schnittbild", "vergleich"], VOR = "5137040"; // Stand vor dem Umbau
const effekte = { schnittbild: { schnitt: "", waerme: "" }, vergleich: { vergleich: "" } };
const R = await raum("labor", NEU, { effekte }), { THREE } = R, N = R.netze();
const K = await laden(`export { ZYL, STANGE, SCHILD, GAS, gasLauf, GLAESER, LABOR_SONNE, LABOR_DACH, LABOR_FENSTER } from "./src/sets/labor_neu.ts"; export * as B from "./src/lib/raumbild.ts";`);
const dir = new THREE.Vector3(...K.LABOR_SONNE).normalize(), sonnig = (p) => R.besonnt(new THREE.Vector3(...p), dir, N);
const im = (n, p, rand = 0.04) => { const [x, y, z] = R.pixel(R.kamera(n), p); return z < 1 && x > rand && x < 1 - rand && y > rand && y < 1 - rand; };
/** Kisten aller Netze, für Abstände und Überschneidungen */
const kasten = (o) => new THREE.Box3().setFromObject(o);

const abdruck = (X) => { const h = createHash("sha256"); let n = 0; X.w.root.updateMatrixWorld(true); X.w.root.traverse((o) => { if (!o.isMesh) return; n++; const m = o.material;
  h.update(Buffer.from(o.geometry.attributes.position.array.buffer)); h.update(o.matrixWorld.elements.map((v) => v.toFixed(6)).join()); h.update([m.type, m.color?.getHexString(), !!m.map, m.transparent, o.layers.mask, o.castShadow, o.receiveShadow, o.renderOrder].join()); }); return { n, hash: h.digest("hex") }; };

test("ohne Look ist das Labor Punkt für Punkt das alte, auch im Verlauf", async () => {
  const W = ["weit", "pult", "maschine"], fx = { effekte: { pult: { toast: "" } }, look: false }, a = await raum("labor", W, fx), b = await raum("labor", W, { ...fx, ref: VOR });
  for (const [n, f] of [["weit", 0], ["pult", 0], ["pult", 20], ["maschine", 33]]) { a.stelle(n, f); b.stelle(n, f); const x = abdruck(a); assert.ok(x.n > 20); assert.deepEqual(x, abdruck(b), `${n}, Bild ${f}`); }
  for (const n of Object.keys(b.def.angles)) assert.deepEqual(a.def.angles[n], b.def.angles[n]);
  for (const n of Object.keys(b.def.marks)) assert.deepEqual(a.def.marks[n], b.def.marks[n]);
});
test("Gegenprobe: mit Look ist es ein anderer Ort", async () => { const a = await raum("labor", ["weit"]), b = await raum("labor", ["weit"], { look: false }); assert.notEqual(abdruck(a).hash, abdruck(b).hash); });

test("Sonne: ein begrenzter Lichtfleck an der Rückwand, Rest im Schatten, Sprossen erkennbar", () => {
  let an = 0, alle = 0, wechsel = 0, vor = null;
  for (let x = -3.9; x < 3.95; x += 0.05) for (let y = 0.5; y < 3.1; y += 0.1) { alle++; if (sonnig([x, y, -2.985])) an++; }
  assert.ok(an / alle > 0.08 && an / alle < 0.3, `Anteil ${(an / alle).toFixed(2)}`);
  for (let x = -1.6; x < 1.6; x += 0.01) /* freie Wand unter dem Regal */ { const s = sonnig([x, 1.2, -2.985]); if (vor !== null && s !== vor) wechsel++; vor = s; }
  assert.equal(wechsel, 6, "drei Felder nebeneinander: sechs Kanten");
});
test("Sonne trifft Figur, Schauzylinder und beide Gläser, nicht die linke Wand", () => {
  assert.ok(sonnig([0.05, 1.5, 0.62])); assert.ok(sonnig([K.ZYL.x, 1.3, K.ZYL.z + 0.2])); for (const x of K.GLAESER.x) assert.ok(sonnig([x, 1.3, K.GLAESER.z + 0.14]), `Glas ${x}`);
  for (let z = -2; z < 2; z += 0.5) assert.ok(!sonnig([-3.9, 1.5, z]));
});
test("die Sonne steht für alle Einstellungen gleich, egal welche Kamera zuerst kommt", async () => {
  const a = await raum("labor", ["schnittbild", "ueberblick"]); for (const X of [R, a]) for (const s of X.SHOTS) assert.ok(X.w.sunCache.get(s.id).distanceTo(dir) < 1e-9);
});

test("Totale: vorn, Mitte und hinten je mit Fläche, Figur frei", () => {
  R.stelle("ueberblick", 90); const k = R.kamera("ueberblick"), T = [0, 0, 0]; let n = 0;
  for (let y = 0; y < 48; y++) for (let x = 0; x < 27; x++) { const t = R.durch(k, (x + 0.5) / 27, (y + 0.5) / 48, N); if (!t) continue; n++; const z = t.point.z, boden = t.point.y < 0.02; if (boden) continue; T[z > 0.9 ? 0 : z > -2 ? 1 : 2]++; }
  assert.ok(T[0] / n > 0.05, `vorn ${T[0] / n}`); assert.ok(T[1] / n > 0.12, `Mitte ${T[1] / n}`); assert.ok(T[2] / n > 0.25, `hinten ${T[2] / n}`);
  for (const y of [0.05, 0.9, 1.6]) { const p = [0.05, y, 0.55], [x, py] = R.pixel(k, p); assert.ok(im("ueberblick", p), `Figur bei ${y}`); const t = R.durch(k, x, py, N); assert.ok(t.distance > k.position.distanceTo(new THREE.Vector3(...p)) - 0.03, `verdeckt bei ${y}`); }
});
test("Nahaufnahme: Kopf ganz im Bild, dahinter überwiegend ruhige Wand", () => {
  for (const p of [[-0.25, 1.75, 0.55], [0.35, 1.75, 0.55], [0.05, 1.2, 0.55]]) assert.ok(im("gesicht", p));
  const k = R.kamera("gesicht"); let wand = 0; for (let i = 0; i < 100; i++) { const t = R.durch(k, 0.2 + 0.6 * ((i % 10) / 9), 0.1 + 0.4 * (Math.floor(i / 10) / 9), N); if (Math.abs(t.point.z + 3) < 0.01) wand++; } assert.ok(wand >= 60, `${wand} %`);
});
const teil = (i) => R.w.parts[`teilchen${i}`], ALLE = Array.from({ length: K.GAS.n }, (_, i) => i);
test("Schnittbild: Teilchen erst nach dem Aufschneiden sichtbar, Gas durchscheinend und bis zum Kolben", () => {
  const frei = (f) => { R.stelle("schnittbild", f); const k = R.kamera("schnittbild"), n = R.netze(); return ALLE.filter((i) => { const [x, y] = R.pixel(k, teil(i).position.toArray()); return R.durch(k, x, y, n).object.geometry === teil(0).geometry; }).length; };
  assert.equal(frei(0), 0); assert.ok(frei(80) >= K.GAS.n - 1, `${frei(80)} sichtbar`);
  const m = R.w.parts.gas.material; assert.ok(m.transparent && !m.depthWrite && m.opacity < 0.6);
  for (const f of [0, 20, 90]) { R.stelle("schnittbild", f); const P = kasten(R.w.parts.piston); assert.ok(P.min.y >= K.ZYL.y0); assert.ok(im("schnittbild", [K.ZYL.x, P.max.y, K.ZYL.z], 0.02)); assert.ok(Math.abs(kasten(R.w.parts.gas).max.y - P.min.y) < 1e-6); }
});
test("Q-48: Karte verdeckt kein Bauteil, Punkt sitzt mitten im Gas, Schrift schreibt eigene Tiefe nahe der Schärfe", () => {
  R.stelle("schnittbild", 80); const S = K.SCHILD, H = R.w.boards.hinweis.canvas, m = H.mesh, k = R.kamera("schnittbild"), L = (u, v) => m.localToWorld(new THREE.Vector3((u - 0.5) * S.breit, (0.5 - v) * S.hoch, 0)), px = (p) => R.pixel(k, p.toArray ? p.toArray() : p), n = R.netze();
  assert.ok(H.mat.depthWrite && H.mat.alphaTest >= 0.5);
  const karteUnten = ((34 + 2 * 66) * ((S.breit * 2500 * S.karte) / 340)) / (S.hoch * 2500);
  for (let u = 0; u <= 1; u += 0.05) for (let v = 0; v <= 1; v += 0.1) { const [x, y] = px(L(u * S.karte, v * karteUnten)); assert.ok(x > 0.005 && y > 0.01, `Karte bei ${x.toFixed(3)}/${y.toFixed(3)}`); const t = R.durch(k, x, y, n); assert.ok(!t || t.distance > 2.2, `Karte liegt vor ${t?.point.toArray().map((q) => q.toFixed(2))}`); }
  const [x, y] = px(L(...S.punkt)), g0 = px([K.ZYL.x - K.ZYL.r, K.ZYL.y0, K.ZYL.z]), g1 = px([K.ZYL.x + K.ZYL.r, K.ZYL.hoch, K.ZYL.z]), a = (x - g0[0]) / (g1[0] - g0[0]), b = (g0[1] - y) / (g0[1] - g1[1]); assert.ok(a > 0.3 && a < 0.7 && b > 0.3 && b < 0.75, `Punkt bei ${a.toFixed(2)}/${b.toFixed(2)}`);
  const A = R.def.angles.schnittbild, tief = (p) => -new THREE.Vector3(...p).applyMatrix4(k.matrixWorldInverse).z, scharf = tief(A.focus); for (const p of [L(0, 0), L(...S.punkt)]) { const d = tief(p.toArray()), c = A.blur * Math.abs(1 - scharf / d) * 1.2; assert.ok(c < 2, `Unschärfe ${c.toFixed(1)} Pixel`); }
  assert.ok(A.blur * (1 - scharf / tief([0, 1.5, -3])) > 5, "Hintergrund bleibt weich");
});
test("Q-49: Tempo folgt der Wurzel der Temperatur, Druck bleibt gleich, Teilchen bleiben im Gas und springen nicht", () => {
  const G = K.gasLauf(30), T = (f) => K.B.teilchen(K.GAS.n, G, f), tempo = (t) => Math.hypot(...t.v);
  assert.equal(G.temperatur(0), 1); assert.ok(G.temperatur(100) > 1.5); for (const f of [0, 40, 48, 100]) { assert.ok(Math.abs(G.temperatur(f) / G.hoch(f) - 1 / G.hoch(0)) < 1e-9, "T/V fest, also gleicher Druck"); for (const t of T(f)) assert.ok(Math.abs(tempo(t) / K.GAS.tempo - Math.sqrt(G.temperatur(f))) < 1e-9); }
  let vor = T(0); for (let f = 0; f <= 140; f++) { const j = T(f); j.forEach((t, i) => { assert.ok(t.ort[1] >= G.r - 1e-9 && t.ort[1] <= G.hoch(f) - G.r + 1e-9); assert.ok(Math.hypot(t.ort[0], t.ort[2]) + G.r < K.ZYL.r); const d = Math.hypot(...t.ort.map((x, k) => x - vor[i].ort[k])); assert.ok(d <= tempo(t) + Math.abs(G.hoch(f) - G.hoch(f - 1)) + 1e-9, `Sprung ${d} bei ${f}`); }); vor = j; }
  assert.deepEqual(T(77), T(77)); assert.equal(K.gasLauf(null).temperatur(500), 1);
});
test("Q-49: Pfeil erst beim Erwärmen, neben Gewicht und Deckel, im Bild", () => {
  R.stelle("schnittbild", 0); assert.ok(!R.w.parts.pfeil.visible); R.stelle("schnittbild", 80); const p = kasten(R.w.parts.pfeil), g = kasten(R.w.parts.piston); assert.ok(R.w.parts.pfeil.visible); assert.ok(p.min.x > K.ZYL.x + 0.09 && p.min.y > K.ZYL.y1 + 0.05); assert.ok(g.max.y > p.min.y); for (const q of [p.min, p.max]) assert.ok(im("schnittbild", q.toArray(), 0.02));
});
/** alle Ecken fester Netze im Zylinder: Ort und Normale relativ zur Achse */
const ecken = (liste, ok) => { const l = [], p = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(); for (const o of liste) { const P = o.geometry.attributes.position, Q = o.geometry.attributes.normal; nm.getNormalMatrix(o.matrixWorld); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const e = { x: p.x - K.ZYL.x, y: p.y, z: p.z - K.ZYL.z }; e.r = Math.hypot(e.x, e.z); if (ok(e)) { n.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); l.push({ ...e, n: n.clone() }); } } } return l; };
test("Zylinderinnenwand: jede Normale zeigt zur Achse, die Außenwand nach außen, Dreiecke passend gedreht", () => {
  const Z = K.ZYL, fest = N.filter((o) => R.sichtbar(o) && !o.material.transparent && o.parent === R.w.root), wand = (r) => ecken(fest, (e) => Math.abs(e.r - r) < 1e-4 && e.z < 1e-4 && (Math.abs(e.y - Z.y0) < 1e-4 || Math.abs(e.y - Z.y1) < 1e-4)).filter((e) => Math.abs(e.n.y) < 0.01 && Math.abs(Math.hypot(e.x * e.n.x, e.z * e.n.z)) > 0 && Math.abs(Math.abs(e.x * e.n.z - e.z * e.n.x)) < 1e-3);
  const innen = wand(Z.r), aussen = wand(Z.r + Z.wand); assert.ok(innen.length >= 48 && aussen.length >= 48, `${innen.length}/${aussen.length}`);
  for (const e of innen) assert.ok((e.x * e.n.x + e.z * e.n.z) / e.r < -0.999, JSON.stringify(e)); for (const e of aussen) assert.ok((e.x * e.n.x + e.z * e.n.z) / e.r > 0.999);
  // von der Achse aus: einseitige Dreiecke sind nur sichtbar, wenn sie nach innen gedreht sind
  for (const w of [100, 140, 180, 220, 260]) { const d = new THREE.Vector3(Math.sin((w * Math.PI) / 180), 0, Math.cos((w * Math.PI) / 180)), t = R.treffer(new THREE.Vector3(Z.x, 1.47, Z.z), d, fest)[0]; assert.ok(t && Math.abs(t.distance - Z.r) < 0.003, `${w}°: ${t?.distance}`); }
});
test("Deckel: Stange geht durch ein Loch mit Führung, im ganzen Hub ohne Berührung", () => {
  const Z = K.ZYL, S = K.STANGE; assert.ok(S.r < S.r + S.spiel && S.r + S.spiel < S.loch);
  for (const f of [0, 20, 90]) { R.stelle("schnittbild", f); const n = R.netze(), kolben = (o) => { for (let p = o; p; p = p.parent) if (p === R.w.parts.piston) return true; return false; }, hub = kasten(R.w.parts.piston), andere = n.filter((o) => R.sichtbar(o) && !o.material.transparent && !kolben(o));
    assert.equal(ecken(andere, (e) => e.y > Z.y1 - 1e-4 && e.y < Z.y1 + 0.2 && e.r < S.r + S.spiel - 1e-4).length, 0, "etwas steckt in der Stange");
    assert.ok(hub.min.y + 0.07 < Z.y1 && hub.max.y - 0.07 > Z.y1 + 0.05, `Kolben oder Gewicht stößt am Deckel an, Bild ${f}`);
    for (let w = 95; w < 270; w += 25) { const t = R.treffer(new THREE.Vector3(Z.x, Z.y1 + 0.02, Z.z), new THREE.Vector3(Math.sin((w * Math.PI) / 180), 0, Math.cos((w * Math.PI) / 180)), andere)[0]; assert.ok(t && Math.abs(t.distance - S.r - S.spiel) < 0.002, `Führung bei ${w}°: ${t?.distance}`); } }
});
test("Vergleich: gleiche Gläser, gleicher Anfang, am Ende nur andere Füllhöhe, beide ganz im Bild", () => {
  const h = (f) => { R.stelle("vergleich", f); return [0, 1].map((i) => kasten(R.w.parts[`fluessig${i}`]).getSize(new THREE.Vector3())); }, G = K.GLAESER;
  const a = h(0), b = h(60); assert.ok(Math.abs(a[0].y - a[1].y) < 1e-9); assert.ok(b[1].y > 2 * b[0].y); assert.ok(Math.abs(b[0].x - b[1].x) < 1e-9); assert.equal(R.w.parts.fluessig0.material, R.w.parts.fluessig1.material);
  assert.ok(G.y + 0.012 + G.ziel < G.y + G.hoch, "läuft nicht über");
  for (const x of G.x) for (const [u, y] of [[-1, G.y], [1, G.y + G.hoch]]) assert.ok(im("vergleich", [x + u * G.r, y, G.z + G.r])); for (const n of ["glas_links", "glas_rechts"]) assert.ok(im("vergleich", R.w.boards[n].canvas.mesh.position.toArray()));
});
test("jede Marke ist frei: kein Möbel im Körper, Boden darunter stimmt", () => {
  for (const [n, m] of Object.entries(R.def.marks)) for (const y of [0.5, 1.0, 1.4]) for (const a of [0, 1, 2, 3]) {
    const p = new THREE.Vector3(m.x, (m.y ?? 0) + y, m.z), t = R.treffer(p, new THREE.Vector3(Math.cos((a * Math.PI) / 2), 0, Math.sin((a * Math.PI) / 2)), N.filter((o) => R.sichtbar(o)), 0.14); assert.equal(t.length, 0, `${n} auf ${y} m`);
  }
  for (const [n, m] of Object.entries(R.def.marks)) { const t = R.treffer(new THREE.Vector3(m.x, (m.y ?? 0) + 0.4, m.z), new THREE.Vector3(0, -1, 0), N.filter((o) => R.sichtbar(o) && !o.material.transparent))[0]; assert.ok(Math.abs(t.point.y - (m.y ?? 0)) < 0.02, `${n}: Boden bei ${t.point.y.toFixed(3)}`); }
});
test("Kontaktschatten liegen auf, keiner schwebt oder steckt im Boden", () => {
  const F = N.filter((o) => o.userData.kontakt); assert.ok(F.length >= 15); assert.ok(F.every((o) => !o.castShadow));
  // an den Ecken darf der weiche Rand überstehen, die Mitte muss aufliegen
  for (const o of F) { const p = o.position.clone(), t = R.treffer(p, new THREE.Vector3(0, -1, 0), N.filter((x) => R.sichtbar(x) && !x.material.transparent))[0]; assert.ok(t && t.distance < 0.02, `bei ${p.toArray().map((v) => v.toFixed(2))}: ${t?.distance}`); }
});
test("Glas ist durchsichtig, wirft keinen Schatten und bekommt keine Tusche", () => { const g = N.filter((o) => o.material.type === "ShaderMaterial" && o.material.uniforms.rand); assert.equal(g.length, 3); for (const o of g) { assert.ok(o.material.transparent && !o.material.depthWrite && !o.castShadow); assert.equal(o.layers.mask, 1 << 3); } });
test("Pfeil und Deckel sind gefüllte Flächen, nicht nur Ränder (three.js lässt sie ohne Kante weg)", () => {
  R.stelle("schnittbild", 80); const n = R.netze(), P = R.w.parts.pfeil, p = P.position, k = R.kamera("schnittbild"); for (const y of [0.05, 0.18]) { const [x, q] = R.pixel(k, [p.x, p.y + y, p.z]); assert.equal(R.durch(k, x, q, n).object, P, `Pfeil bei ${y}`); }
  const t = R.treffer(new THREE.Vector3(K.ZYL.x + 0.1, 1.6, K.ZYL.z - 0.1), new THREE.Vector3(0, -1, 0), n.filter((o) => R.sichtbar(o) && o !== P))[0]; assert.ok(Math.abs(t.point.y - K.ZYL.y1 - 0.04) < 1e-3, `Deckel von oben: ${t.point.y}`);
});
test("Q-49: Spuren verdecken keine Kugel, Teilchen nutzen die ganze Breite", () => {
  R.stelle("schnittbild", 80); R.w.root.updateMatrixWorld(true); const x = ALLE.map((i) => teil(i).position.x - K.ZYL.x); for (const i of ALLE) assert.ok(kasten(R.w.parts[`spur${i}`]).max.z < teil(i).position.z, `Spur ${i}`);
  assert.ok(x.filter((v) => v < -0.05).length >= 3 && x.filter((v) => v > 0.05).length >= 3, x.map((v) => v.toFixed(2)).join(" "));
});
test("Q-50: Figur zeigt auf den Versuch und schaut hin, beides und der Raum sind im Bild, wenig Luft oben", async () => {
  const X = await buehneVon("mikrotest/labor/shots.json"); assert.equal(X.ende, 360); const s = X.stand(60), { K: F, h } = s.figuren[0], j = X.M.gelenke(h), P = (p) => X.pix(p, 1, 1), B = (p) => P(X.M.imRaum(F.pos, F.k, s.auge, p, 0).toArray()), Z = K.ZYL;
  const kopf = B(j.kopf), rand = Math.abs(B([j.kopf[0] + 118, j.kopf[1]])[0] - kopf[0]), hand = B(j.rechts.h), links = P([Z.x - Z.r - Z.wand, 1.2, Z.z]), rechts = P([Z.x + 0.25, 1.7, Z.z]), oben = P([Z.x, 1.82, Z.z]);
  assert.ok(h.dreh >= 30 && h.dreh <= 60, "Dreiviertelansicht"); assert.ok(h.blick[0] > 0.6 && h.blick[1] > 0.1, `Blick ${h.blick}`);
  assert.ok(kopf[0] - rand > 0.08 && kopf[0] + rand < links[0] + 0.03, `Kopf ${kopf[0]}±${rand}, Zylinder ab ${links[0]}`); assert.ok(rechts[0] < 0.98, `rechts ${rechts[0]}`);
  assert.ok(hand[0] > kopf[0] + 0.1 && hand[0] < links[0] && links[0] - hand[0] < 0.12, `Hand ${hand[0]}, Zylinder ab ${links[0]}`); assert.ok(hand[1] > oben[1] && hand[1] < P([Z.x, Z.y0, Z.z])[1]); assert.ok(j.rechts.zug < 1.0001);
  assert.ok(Math.min(oben[1], kopf[1] - rand * 9 / 16 * 1.25) < 0.24, `Luft oben ${oben[1]}`);
});
test("Dachlicht: überlappende Fenster sind ein Fehler", () => assert.throws(() => K.B.dachlicht(new THREE.Group(), 3, [{ x: [0, 1], z: [0, 1], felder: [1, 1] }, { x: [0, 1], z: [0.5, 2], felder: [1, 1] }]), /überlappen/));
