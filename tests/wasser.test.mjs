// Wasser geprüft ohne Bild: Höhen, Strömung, schwimmende Dinge, Spritzer, der See. Sagt nichts über das Aussehen (docs/WASSER.md).
import test from "node:test";
import assert from "node:assert/strict";
import { laden } from "../scripts/ts_bundle.mjs";
import { raum } from "../scripts/raumprobe.mjs";
import { attrappe } from "./gl_attrappe.mjs";

const M = await laden(`export * from "./src/lib/wasser.ts"; export * from "./src/lib/wasserflaeche.ts"; export * from "./src/sets/see.ts"; export * as THREE from "three";`), { THREE } = M;
const nah = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m ?? ""} ${a} statt ${b}`), W = { x: 1, z: -2, radius: 13, kern: 3.4, mulde: 0.85, tempo: 3, sog: 0.3, sinn: 1, staerke: 1 };
const PUNKTE = [[0, 0], [3.1, -7.4], [-12, 5], [1, -1.9], [40, -33]], bild = (w, t) => PUNKTE.map(([x, z]) => { const s = M.stand(w, t); return [s.flaeche(x, z), s.zug(x, z)]; });

test("jedes Bild für sich: Reihenfolge und Vorgeschichte ändern nichts", () => {
  const w = M.wasser("see", { wirbel: [{ ...W, staerke: [[1, 0], [4, 1]] }], pegel: [[0, 0], [9, -2]] }), zeiten = [0, 0.7, 2.5, 6, 11], vor = zeiten.map((t) => bild(w, t)), zurueck = [...zeiten].reverse().map((t) => bild(w, t)).reverse();
  assert.deepEqual(vor, zurueck); const a = M.treibt(w, { x: 6, z: -3 }, 1, 7.3); M.treibt(w, { x: 0, z: 1 }, 0, 3); assert.deepEqual(M.treibt(w, { x: 6, z: -3 }, 1, 7.3), a);
});
test("Steigung passt zur Höhe, auch im Wirbel und an seinem Rand", () => {
  const w = M.wasser("meer", { wirbel: [W, { ...W, x: 9, z: 4, sinn: -1 }] }), s = M.stand(w, 3.3), e = 1e-4;
  for (let i = 0; i < 300; i++) { const x = ((i * 7.31) % 34) - 15, z = ((i * 3.77) % 34) - 17, f = s.flaeche(x, z); nah(f.dx, (s.flaeche(x + e, z).y - s.flaeche(x - e, z).y) / (2 * e), 2e-4, "dx"); nah(f.dz, (s.flaeche(x, z + e).y - s.flaeche(x, z - e).y) / (2 * e), 2e-4, "dz"); }
});
test("Verlauf: Summe ist die Fläche darunter, vor, in und nach den Stützstellen", () => {
  const v = [[1, 0], [3, 2], [4, -1]]; for (const t of [-2, 0, 0.5, 1, 2.2, 3.4, 4, 9]) { let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += (M.wert(v, ((i + 0.5) / n) * t) * t) / n; nah(M.summe(v, t), s, 1e-3, `t=${t}`); }
  nah(M.summe([[-3, 2], [5, 2]], 4), 8, 1e-9); nah(M.summe([[2, 1], [3, 5]], -2), -2, 1e-9);
});
test("jeder Wert wirkt nur auf seine Sache", () => {
  const w = M.wasser("see"), s = M.stand(w, 2), d = (v) => M.stand(M.wasser("see", v), 2), [x, z] = [4, -3];
  nah(d({ pegel: -1.5 }).flaeche(x, z).y, s.flaeche(x, z).y - 1.5, 1e-12); assert.deepEqual(d({ pegel: -1.5 }).zug(x, z), s.zug(x, z));
  assert.deepEqual(d({ wellen: { hoehe: 0.4 } }).zug(x, z), s.zug(x, z)); nah(d({ wellen: { hoehe: 0 } }).flaeche(x, z).y, 0, 1e-12); nah(d({ wellen: { hoehe: 0.1 } }).flaeche(x, z).y, 2 * s.flaeche(x, z).y, 1e-12);
  assert.notDeepEqual(d({ stroemung: { tempo: 2 } }).zug(x, z), s.zug(x, z)); assert.deepEqual(d({ wirbel: [{ ...W, staerke: 0 }] }).flaeche(x, z), s.flaeche(x, z));
});
test("Wirbel: flache Mulde, dreht und zieht nach innen, außerhalb unberührt", () => {
  const still = { wellen: { hoehe: 0 }, stroemung: { tempo: 0 } }, s = M.stand(M.wasser("see", { ...still, wirbel: [W] }), 5); let vor = -1e9;
  nah(s.flaeche(W.x, W.z).y, -W.mulde, 1e-9); for (let r = 0; r <= 13; r += 0.25) { const y = s.flaeche(W.x + r, W.z).y; assert.ok(y >= vor - 1e-12, "steigt nach außen"); vor = y; }
  nah(s.flaeche(W.x + 13, W.z).y, 0, 1e-12); assert.deepEqual(s.zug(W.x + 13.1, W.z), [0, 0]);
  for (const sinn of [1, -1]) { const v = M.stand(M.wasser("see", { ...still, wirbel: [{ ...W, sinn }] }), 5).zug(W.x + 5, W.z); assert.ok(v[0] < 0 && Math.sign(v[1]) === sinn); nah(-v[0] / Math.abs(v[1]), W.sog, 1e-9); }
  assert.ok(M.muldenSteigung(M.SEE_WIRBEL) < 0.25, "See: Mulde, kein Trichter"); assert.ok(M.SEE_WIRBEL.radius / M.SEE_WIRBEL.mulde > 12);
});
test("falsche Angaben brechen mit klarer Meldung ab", () => {
  assert.throws(() => M.wasser("see", { wirbel: [{ ...W, kern: 20 }] }), /kern/); assert.throws(() => M.wasser("see", { pegel: [[2, 0], [1, 1]] }), /aufsteigend/); assert.throws(() => M.wasser("see", { wellen: { laenge: 0 } }), /laenge/); assert.throws(() => M.wasser("see", { pegel: [] }), /Verlauf/);
});
test("Kahn liegt auf dem Wasser, kippt mit der Mulde und treibt in Drehrichtung nach innen", () => {
  const still = { wellen: { hoehe: 0 }, stroemung: { tempo: 0 } }, o = { laenge: 6, breite: 2.4, tiefgang: 0.4 };
  const eben = M.schwimmt(M.stand(M.wasser("see", { ...still, pegel: 1.2 }), 0), 3, 4, 0.7, o); assert.deepEqual([eben.pos, eben.nick, eben.roll].flat().map((v) => +v.toFixed(9) + 0), [3, 0.8, 4, 0, 0]);
  const w = M.wasser("see", { ...still, wirbel: [{ ...W, x: 0, z: 0 }] }), s = M.stand(w, 2);
  // Bug zeigt nach außen (+x): Bug höher. Quer dazu: eine Seite höher. Nach dem Setzen steht der Rumpf wirklich so
  for (const dreh of [0, Math.PI / 2, 2.1]) { const l = M.schwimmt(s, 4, 0, dreh, o), g = new THREE.Object3D(); M.setze(g, l); g.updateMatrixWorld(); const a = g.localToWorld(new THREE.Vector3(1, 0, 0)), b = g.localToWorld(new THREE.Vector3(0, 0, 1)), c = Math.cos(dreh), n = Math.sin(dreh);
    nah(a.x - 4, c * Math.cos(l.nick), 0.02); nah(a.z, -n * Math.cos(l.nick), 0.02); const h = (x, z) => s.flaeche(4 + x, z).y; nah(a.y - g.position.y, (h(c * 2, -n * 2) - h(-c * 2, n * 2)) / 4, 0.03, "Bug"); nah(b.y - g.position.y, h(n, c) / 2 - h(-n, -c) / 2, 0.03, "Seite"); }
  let r = 7, winkel = 0; for (let t = 1; t <= 8; t++) { const p = M.treibt(w, { x: 7, z: 0 }, 0, t), q = Math.hypot(p.x, p.z), a = Math.atan2(p.z, p.x); assert.ok(q < r); r = q; if (t < 4) { assert.ok(a > winkel); winkel = a; } }
  nah(M.treibt(M.wasser("fluss", { stroemung: { tempo: 2 } }), { x: 0, z: 0 }, 1, 4).x, 6, 1e-9); assert.deepEqual(M.treibt(w, { x: 7, z: 0, dreh: 0.4 }, 3, 2), { x: 7, z: 0, dreh: 0.4 });
});
test("Spritzer: Wurfbahn, vorher und nachher leer, gleiche Saat gleiche Tropfen", () => {
  const q = { ort: [1, 0.2, 3], ab: 2, zahl: 40, hoch: 5, weit: 1.5, groesse: 0.1, saat: 4 }; assert.equal(M.spritzer(q, 1.99).length, 0); assert.equal(M.spritzer(q, 3.3).length, 0);
  const l = M.spritzer(q, 2.4); assert.ok(l.length > 15); for (const [x, y, z, r] of l) { assert.ok(y >= 0.2 && y < 1.6 && Math.hypot(x - 1, z - 3) <= 0.61 && r > 0 && r <= 0.1); } assert.deepEqual(M.spritzer(q, 2.4), l); assert.notDeepEqual(M.spritzer({ ...q, saat: 5 }, 2.4), l);
});

const R = await raum("see", ["weit", "kahn"], { effekte: { kahn: { wirbel: "" } } }), F = R.w.parts.wasser;
test("gezeichnete Fläche ist die gerechnete: Höhe, Normale, Tiefe an jedem Netzpunkt", () => {
  R.stelle("kahn", 100); const s = M.stand(M.seeWasser(R.w, 2).W, (R.SHOTS[1].a + 100) / 30), g = F.geometry.attributes, v = g.position;
  for (let i = 0; i < v.count; i += 37) { const x = v.getX(i), z = v.getZ(i), h = s.flaeche(x, z); nah(v.getY(i), h.y, 1e-5); nah(g.tiefe.getX(i), h.y - M.seeBoden(x, z), 1e-5); nah(-g.normal.getX(i) / g.normal.getY(i), h.dx, 1e-5); }
  const i = [...Array(v.count).keys()].find((k) => Math.hypot(v.getX(k), v.getZ(k)) < 0.4); assert.ok(v.getY(i) < -0.6, "Mulde ist im Netz");
});
test("See: ohne Effekt kein Wirbel, Kahn schwimmt am selben Platz; Netz deckt das Ufer; Steg über, Seegrund unter Wasser", () => {
  R.stelle("weit", 30); assert.equal(M.seeWasser(R.w, 1).W.wirbel.length, 0); const a = R.w.parts.kahn.position.clone(); R.stelle("kahn", 0); nah(R.w.parts.kahn.position.x, a.x, 1e-9); R.stelle("kahn", 110); assert.ok(R.w.parts.kahn.position.distanceTo(a) > 0.3);
  F.geometry.computeBoundingBox(); const b = F.geometry.boundingBox; for (let i = 0; i < 720; i++) { const c = Math.cos(i / 114.6), n = Math.sin(i / 114.6); for (let r = 0; r < 70; r += 0.5) if (M.seeBoden(c * r, n * r - 19) > 0.1) { assert.ok(c * r > b.min.x && c * r < b.max.x && n * r - 19 > b.min.z && n * r - 19 < b.max.z); break; } }
  assert.ok(M.seeBoden(0, 0) < -2.5 && M.seeBoden(0, 0) > -3.4); for (const m of Object.values(R.def.marks)) assert.ok(m.y > 0.2);
});
test("Shader: jede Ersetzung hat gegriffen, die Werte kommen an, zwei Farbsätze unterscheiden sich", () => {
  const A = attrappe(), r = new THREE.WebGLRenderer({ canvas: A.canvas, context: A.gl }), sc = new THREE.Scene(), c = new THREE.PerspectiveCamera(), L = new THREE.DirectionalLight(); c.layers.enableAll();
  const f = new M.Wasserflaeche({ X: M.linien(-5, 5, 0, 1, 0), Z: M.linien(-5, 5, 0, 1, 0), boden: () => -2 }); sc.add(L, f); f.zeige(M.wasser("see", { wirbel: [W] }), 2, { koerper: [{ x: 0, z: 0, laenge: 1, breite: 1, dreh: 0 }] }); r.render(sc, c);
  const z = A.zuege.find((x) => x.f.includes("wFlach")); assert.ok(z); for (const t of ["diffuseColor.rgb = wc", "sunVis", "mix( wSchatten"]) assert.ok(z.f.includes(t), t); assert.ok(!z.f.includes("#include <map_fragment>"));
  assert.ok(!/fwidth\( *fract\( [aw][12]? \* /.test(z.f) && !/strich\([^;]*fract/.test(z.f), "Steigung vor dem Falten messen (Fehllinien in Bild B)");
  const vor = f.material, tag = JSON.stringify(f.U.wTief.value); f.stimmung("night"); assert.notEqual(JSON.stringify(f.U.wTief.value), tag); assert.equal(f.material, vor);
  assert.throws(() => f.zeige(M.wasser("see", { wirbel: [W, W, W, W] }), 0), /höchstens/);
});
test("Gitterlinien: aufsteigend, Rand genau getroffen, in der Mitte am feinsten", () => { const l = M.linien(-20, 31, 4, 0.5, 0.05); assert.equal(l[0], -20); assert.equal(l.at(-1), 31); assert.ok(l.every((x, i) => !i || x > l[i - 1])); const k = l.indexOf(4); assert.ok(k > 0 && l[k + 1] - l[k] < l.at(-2) - l.at(-3)); });
