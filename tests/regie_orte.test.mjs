// Regieplan an echten Orten: von Hand gebaute Orte (planKameras) und alle Orte der Bibliothek auf einer gemeinsamen Bühne (Q-16).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { laden } from "../scripts/ts_bundle.mjs";

const M = await laden(`export { regie } from "./src/lib/regie.ts"; export { librarySets, planKameras } from "./src/sets/clip.ts"; export { LIBRARY } from "./src/sets/index.ts"; export { RoomWorld } from "./src/lib/room.ts";
  export { kasten, befund, RAENDER } from "./src/lib/bildfeld.ts"; export * as THREE from "three";`);
const { THREE } = M;
const L = [{ id: 0, text: "Innen läuft es anders.", start: 0, end: 1.9 }], W = ["Innen", "läuft", "es", "anders."].map((w, i) => ({ w, s: i * 0.5, e: i * 0.5 + 0.4 }));

test("Erklärung: Außen und Innen in einem Satz, Schärfe wandert, Blickpunkt frei in 9:16 und 16:9", () => {
  const plan = { fassung: 2, ende: { zeile: 0, ende: true, plus: 40 }, ereignisse: { innen: { ab: { zeile: 0, wort: "läuft" }, dauer: 20 } }, punkte: { kolben: { pos: [0, 1, 0], groesse: [0.3, 0.3, 0.3] }, ventil: { pos: [0.1, 1.1, -0.5] } },
    shots: [{ place: "motor", kamera: [{ von: { pos: [2, 1.6, 5], look: "kolben", fov: 40 } }] }, { place: "motor", ab: "innen", weiter: true, kamera: [{ von: { pos: [0.2, 1.1, 1.6], look: "kolben", fov: 40, blur: 9 } }, { schaerfe: "ventil", ab: { nach: "innen" }, dauer: 10 }] }] };
  const T = M.regie(L, W, plan), K = M.planKameras(plan, T, "motor"), shots = T.SHOTS.map((s) => ({ ...s, light: "warm" }));
  class Motor extends M.RoomWorld { constructor() { super(K.cam, shots); } stage() { return { places: [], fx: [] }; } }
  const w = new Motor(); assert.deepEqual(shots.map((s) => [s.a, s.b]), [[0, 15], [15, 97]]);
  for (const [aspect, R] of [[9 / 16, M.RAENDER.short], [16 / 9, M.RAENDER.long]]) for (const [id, f] of [[1, 0], [1, 14], [2, 15], [2, 96]]) {
    const cam = new THREE.PerspectiveCamera(40, aspect); w.update(id, f, cam, new THREE.Scene()); assert.equal(M.befund(M.kasten(cam, [0, 1, 0], plan.punkte.kolben.groesse), R), "", `${aspect} Bild ${f}`);
  }
  assert.deepEqual([34, 35, 45, 90].map((f) => K.dof(2, f).focus()), [[0, 1, 0], [0, 1, 0], [0.1, 1.1, -0.5], [0.1, 1.1, -0.5]]); assert.equal(K.dof(2, 90).cInf, 9); assert.throws(() => K.cam(9, 0), /Einstellung 9/);
  delete plan.shots[1].kamera; assert.throws(() => M.planKameras(plan, T, "motor"), /Einstellung 2, Kamera: fehlt/);
});

const foto = (w, id, f) => {
  const cam = new THREE.PerspectiveCamera(40, 9 / 16); w.update(id, f, cam, new THREE.Scene()); const o = [];
  w.root.traverse((x) => { x.updateMatrix(); let v = x.visible; x.traverseAncestors((y) => { v &&= y.visible; }); const p = x.geometry?.attributes?.position; o.push(v ? x.matrix.elements.map((n) => +n.toFixed(6)).join() + (x.intensity ?? "") + (p && p.count < 5000 ? [...p.array.slice(0, 300)].reduce((a, b, i) => a + b * (i + 1), 0).toFixed(5) : "") : "-"); });
  return JSON.stringify([cam.matrixWorld.elements, o]);
};
for (const [ort, def] of Object.entries(M.LIBRARY)) test(`Bibliothek ${ort}: gemeinsame Bühne zeigt in jeder Reihenfolge dasselbe wie eine frische`, () => {
  const [w1, w2] = Object.keys(def.angles), effekte = Object.keys(def.effects ?? {});
  const plan = { fassung: 2, ereignisse: { los: { ab: { zeile: 0, wort: "läuft" }, dauer: 30, was: "Test" } }, ende: { zeile: 0, ende: true, plus: 60 },
    shots: [{ place: ort, kamera: [{ von: w1 }], fx: Object.fromEntries(effekte.map((e) => [e, "@los"])), ...(def.crowd ? { crowd: 6 } : {}), cast: [{ who: "chef", at: Object.keys(def.marks)[0], on: [{ word: "@los", expr: "shock" }] }] }, { place: ort, ab: { nach: "los" }, weiter: true, kamera: [{ von: w2 }] }] };
  const T = M.regie(L, W, plan), P = T.SHOTS.map((s) => ({ ...s, light: "day" })), { SETS, XF } = M.librarySets(plan, T, P); assert.equal(SETS[1], SETS[2]); assert.equal(XF.size, 0);
  const F = [0, 14, 15, 16, 30, 44, 45, 46, 60, 100], id = (f) => (f < 45 ? 1 : 2), w = SETS[1].make({}), vor = F.map((f) => foto(w, id(f), f)), rueck = [...F].reverse().map((f) => foto(w, id(f), f)).reverse();
  F.forEach((f, i) => { assert.equal(rueck[i], vor[i], `rückwärts, Bild ${f}`); if (i % 3 === 0) assert.equal(foto(SETS[1].make({}), id(f), f), vor[i], `frisch, Bild ${f}`); });
});

test("das Beispiel in docs/REGIE.md läuft so, wie es dasteht", () => {
  const plan = JSON.parse(readFileSync(new URL("../docs/REGIE.md", import.meta.url), "utf8").match(/```json\n([\s\S]*?)```/)[1]);
  const l = [{ id: 0, text: "Das Brot fällt.", start: 0, end: 1.4 }], w = ["Das", "Brot", "fällt."].map((x, i) => ({ w: x, s: i * 0.5, e: i * 0.5 + 0.4 }));
  const T = M.regie(l, w, plan), { SETS } = M.librarySets(plan, T, T.SHOTS.map((s) => ({ ...s, light: "day" })));
  assert.deepEqual([T.SHOTS.map((s) => [s.a, s.b]), T.TOTAL], [[[0, 60], [60, 135]], 135]); assert.equal(SETS[1], SETS[2]); assert.ok(SETS[1].make({}).camAt(2, 60));
});
