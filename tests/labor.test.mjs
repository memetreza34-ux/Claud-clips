// Labor mit Look, geprüft ohne Bild: Strahlen durch die echte Kamera und zur Sonne (scripts/raumprobe.mjs). Sagt nichts über das Aussehen.
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { raum } from "../scripts/raumprobe.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
import { buehneVon } from "../scripts/bewegungsbogen.mjs";

const NEU = ["ueberblick", "gesicht", "schnittbild", "vergleich"], VOR = "5137040"; // Stand vor dem Umbau
const effekte = { schnittbild: { schnitt: "", druck: "" }, vergleich: { vergleich: "" } };
const R = await raum("labor", NEU, { effekte }), { THREE } = R, N = R.netze();
const K = await laden(`export { ZYL, STANGE, GLAESER, LABOR_SONNE, LABOR_DACH, LABOR_FENSTER } from "./src/sets/labor_neu.ts"; export * as B from "./src/lib/raumbild.ts";`);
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
  assert.deepEqual(a.def.marks, b.def.marks);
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
test("Schnittbild: Kolben und Gas erst nach dem Aufschneiden sichtbar, Punkt des Schilds sitzt im Gas", () => {
  const Z = K.ZYL, gas = (f) => { R.stelle("schnittbild", f); const k = R.kamera("schnittbild"), [x, y] = R.pixel(k, [Z.x, 1.1, Z.z + 0.1]); return R.durch(k, x, y, R.netze()).object === R.w.parts.gas; };
  assert.ok(!gas(0)); assert.ok(gas(40));
  for (const f of [0, 90]) { R.stelle("schnittbild", f); const P = kasten(R.w.parts.piston); assert.ok(P.min.y >= Z.y0); assert.ok(im("schnittbild", [Z.x, P.max.y, Z.z], 0.02), `Gewicht bei ${f}`); assert.ok(Math.abs(kasten(R.w.parts.gas).max.y - P.min.y) < 1e-6, "Gas endet am Kolben"); }
  const m = R.w.boards.hinweis.canvas.mesh, { width: b, height: h } = m.geometry.parameters, k = R.kamera("schnittbild"), punkt = m.localToWorld(new THREE.Vector3((0.72 - 0.5) * b, (0.5 - 0.965) * h, 0)), [x, y] = R.pixel(k, punkt.toArray());
  assert.equal(R.durch(k, x, y, R.netze()).object, R.w.parts.gas); for (const [u, v] of [[-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5]]) assert.ok(im("schnittbild", m.localToWorld(new THREE.Vector3(u * b, v * h, 0)).toArray(), 0.02), "Schild im Bild");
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
test("Bilderplan lädt, Figur steht in beiden Einstellungen frei im Bild", async () => {
  const X = await buehneVon("mikrotest/labor/shots.json"); assert.equal(X.ende, 360);
  const kopf = (f) => { const s = X.stand(f), { K, h } = s.figuren[0], j = X.M.gelenke(h), P = (dx) => X.pix(X.M.imRaum(K.pos, K.k, s.auge, [j.kopf[0] + dx, j.kopf[1]], 0).toArray(), 1, 1); return { x: P(0)[0], y: P(0)[1], breit: Math.abs(P(118)[0] - P(-118)[0]), fuss: K.fuesse.map((b) => X.pix(b.bei, 1, 1)[1]) }; };
  const t = kopf(60), n = kopf(150); assert.ok(t.x + t.breit / 2 < 0.92 && t.x - t.breit / 2 > 0.3, `Totale ${JSON.stringify(t)}`); assert.ok(Math.max(...t.fuss) < 0.99); assert.ok(n.breit > 0.55 && n.breit < 0.75 && n.y > 0.38 && n.y < 0.55, `Nah ${JSON.stringify(n)}`);
});
test("Dachlicht: überlappende Fenster sind ein Fehler", () => assert.throws(() => K.B.dachlicht(new THREE.Group(), 3, [{ x: [0, 1], z: [0, 1], felder: [1, 1] }, { x: [0, 1], z: [0.5, 2], felder: [1, 1] }]), /überlappen/));
