// Zustände an Requisiten (stand, lauf), neue Orte und Untertitel ohne eigenes Bild. Reine Rechnung.
import assert from "node:assert/strict"; import test from "node:test";
import { buehneVon } from "../scripts/bewegungsbogen.mjs"; import { laden } from "../scripts/ts_bundle.mjs";
const M = await laden(`export * as THREE from "three"; export { standAuf } from "./src/sets/requisiten.ts"; export { gruppen } from "./src/lib/untertitel.ts";`);

test("ein Zustand läuft vom Stand zum Ziel und bleibt dort", () => {
  const r = { was: "block_liegt", bei: [0, 0, 0], stand: { zu: 0 }, lauf: [{ was: "zu", ab: "klappt", auf: 1, dauer: 10 }] }, z = () => 20, w = [0, 20, 25, 30, 90].map((f) => M.standAuf(r, f, z).zu);
  assert.equal(w[0], 0); assert.ok(w[2] > 0 && w[2] < 1); assert.equal(w[3], 1); assert.equal(w[4], 1);
});
test("alle Orte des Bankraubs lassen sich bauen, alle Eckpunkte sind Zahlen", async () => {
  const X = await buehneVon("projects/bankraub/shots.json"), da = new Set(), plan = X.M.plan.shots;
  for (const sh of X.M.SHOTS) { const n = plan[sh.id - 1].place; if (da.has(n)) continue; da.add(n); let k = 0; X.stand(sh.a).w.root.traverse((o) => { if (o.isMesh) { k++; const p = o.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 7) assert.ok(Number.isFinite(p[i]), `${n}/${o.name}`); } }); assert.ok(k > 3, `${n}: ${k} Teile`); }
  assert.ok(da.size >= 9, [...da].join());
});
test("ein Wort ohne eigenes Bild verschwindet nicht, es geht im Nachbarn auf", () => {
  const w = [{ w: "Es", s: 1, e: 1 }, { w: "lief.", s: 1.0, e: 1.4 }, { w: "Da", s: 1.6, e: 1.6 }], g = M.gruppen(w); assert.equal(g.map((x) => x.w).join(" "), "Es lief. Da"); for (const x of g) assert.ok(x.b > x.a);
});
