// Kamera ohne Render: flight (src/lib/flight.ts) und camOf (src/lib/room.ts).
// room.ts läuft im eingecheckten Stand (HEAD) und zusätzlich in der lokalen Fassung, falls sie abweicht.
// Bewusst NICHT geprüft: Drehtabelle, Punch-Stärke, Dauer der Bewegungen (Q-07, Q-09, Q-11 werden später entschieden).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { flight } from "../src/lib/flight.ts";
import { ROOT, ausGit, laden } from "../scripts/ts_bundle.mjs";

const weg = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const gueltig = (c) => { assert.ok([...c.pos, ...c.look, c.fov, c.roll].every(Number.isFinite), JSON.stringify(c)); assert.ok(c.fov > 1 && c.fov < 120, `Sichtwinkel ${c.fov}`); assert.ok(weg(c.pos, c.look) > 0.01, "Kamera steht im Blickpunkt"); };
/** Sprung an einer Stelle: bleibt auch bei beliebig kleinem Zeitschritt übrig */
const sprung = (cam, f, e = 1e-4) => { const a = cam(f - e), b = cam(f + e); return weg(a.pos, b.pos) + weg(a.look, b.look) + Math.abs(a.fov - b.fov); };

const stops = () => [
  { f: 0, dur: 0, pos: [0, 1, 5], look: [0, 1, 0], fov: 40, toPos: [0, 1, 4.6] },
  { f: 60, dur: 24, pos: [3, 1.5, 4], look: [1, 1, 0], fov: 32, toPos: [3.2, 1.5, 3.8] },
  { f: 120, dur: 20, pos: [-2, 2, 6], look: [0, 1, -1], fov: 45 },
];

test("5 flight: ohne Schnitt nur gültige Zahlen und kein Sprung", () => {
  const { cam, dof } = flight(stops(), 180);
  for (let f = 0; f < 180; f++) { gueltig(cam(f)); assert.ok(dof(f).focus().every(Number.isFinite)); if (f) assert.ok(sprung(cam, f) < 0.01, `Sprung bei Bild ${f}`); }
});

test("5 flight: kommt am Halt an und bewegt sich in die richtige Richtung", () => {
  const { cam } = flight(stops(), 180);
  assert.ok(weg(cam(84).pos, [3.08, 1.5, 3.92]) < 0.1);
  for (let f = 60; f < 84; f++) assert.ok(cam(f + 1).pos[0] > cam(f).pos[0] - 0.01, `rückwärts bei Bild ${f}`);
  for (let f = 121; f < 140; f++) assert.ok(cam(f).pos[0] < cam(f - 1).pos[0] + 0.01, `rückwärts bei Bild ${f}`);
});

test("5 flight: geplanter Schnitt springt genau auf seinem Bild, sonst nirgends", () => {
  for (const c of [55, 60, 90, 112]) {
    const { cam } = flight(stops(), 180, [], [c]);
    for (let f = 1; f < 180; f++) assert.equal(sprung(cam, f) > 0.5, f === c, `Schnitt ${c}, Bild ${f}`);
  }
});

test("5 flight: Stoß wackelt nur kurz, danach steht die Kamera wieder wie ohne", () => {
  const a = flight(stops(), 180).cam, b = flight(stops(), 180, [{ f: 100, k: 1 }]).cam;
  assert.deepEqual(b(99), a(99)); assert.notDeepEqual(b(100), a(100)); assert.deepEqual(b(110), a(110));
  for (let f = 95; f < 112; f++) gueltig(b(f));
});

test("Q-33 flight: jeder Schnitt sitzt auf seinem Bild oder steht in verworfen, ein Halt gehört nur einem Schnitt", () => {
  for (const [cuts, weg] of [[[10], [10]], [[14], [14]], [[15], []], [[46], []], [[74], []], [[150], [150]], [[110, 122], [122]], [[50, 55], []], [[60, 120], []], [[112, 60], []], [[177], [177]]]) {
    const F = flight(stops(), 180, [], cuts); assert.deepEqual(F.verworfen, weg, `Schnitte ${cuts}`);
    for (const c of cuts) assert.equal(sprung(F.cam, c) > 0.5, !weg.includes(c), `Schnitt ${c} von ${cuts}`);
    if (weg.length) assert.throws(() => flight(stops(), 180, [], cuts, true), new RegExp(`Bild ${weg}`)); else assert.doesNotThrow(() => flight(stops(), 180, [], cuts, true));
  }
  assert.deepEqual(flight(stops(), 180, [], [0, 180, 400]).verworfen, []); // gehören zu anderen Orten
});

const P = [{ id: 1, a: 0, b: 90, light: "day" }, { id: 2, a: 90, b: 200, light: "day" }];
const pos = [0, 1, 5], look = [0, 1, 0];
const shot = (o = {}) => ({ keys: [{ f: 0, pos, look, fov: 40 }], creep: 0, cInf: [4], ...o });
const lokalAnders = readFileSync(path.join(ROOT, "src/lib/room.ts"), "utf8") !== ausGit("HEAD", "src/lib/room.ts");
for (const [stand, o] of [["HEAD", { ref: "HEAD" }], ["lokal", {}]]) {
  test(`6 camOf (${stand})`, { skip: stand === "lokal" && !lokalAnders && "lokale room.ts gleich HEAD" }, async (t) => {
    const { camOf } = await laden('export { camOf } from "./src/lib/room.ts";', o);
    const fest = { direct: false, noArrive: true, drift: [0, 0, 0] };
    await t.test("direct:false ohne Fahrt: genau die geplante Kamera, bei jeder Einstellungsnummer", () => {
      for (const id of [1, 2]) for (let f = P[id - 1].a; f < P[id - 1].b; f++) {
        const c = camOf({ [id]: shot({ ...fest, keys: [{ f: P[id - 1].a, pos, look, fov: 40 }] }) }, P)(id, f);
        assert.ok(weg(c.pos, pos) < 1e-9 && weg(c.look, look) < 1e-9 && Math.abs(c.fov - 40) < 1e-9);
      }
    });
    await t.test("direct:false mit Standardfahrt: bleibt nahe am Plan, dieselbe Seite", () => {
      for (let f = 0; f < 90; f++) { const c = camOf({ 1: shot({ direct: false }) }, P)(1, f); gueltig(c); assert.ok(weg(c.pos, pos) < 0.12 * weg(pos, look), `Bild ${f}: ${c.pos}`); }
    });
    await t.test("zwischen zwei Haltepunkten: gleitend, monoton, Ziel erreicht", () => {
      const cam = camOf({ 1: shot({ ...fest, keys: [{ f: 0, pos, look, fov: 40 }, { f: 30, dur: 20, pos: [2, 1, 4], look: [1, 1, 0], fov: 30 }], cInf: [4, 4] }) }, P);
      for (let f = 1; f < 90; f++) { gueltig(cam(1, f)); assert.ok(sprung((x) => cam(1, x), f) < 0.01); assert.ok(cam(1, f).pos[0] >= cam(1, f - 1).pos[0] - 1e-9); assert.ok(cam(1, f).fov <= cam(1, f - 1).fov + 1e-9); }
      assert.ok(weg(cam(1, 50).pos, [2, 1, 4]) < 1e-9); assert.ok(Math.abs(cam(1, 50).fov - 30) < 1e-9);
    });
    await t.test("cut springt genau auf seinem Bild", () => {
      const cam = camOf({ 1: shot({ ...fest, keys: [{ f: 0, pos, look, fov: 40 }, { f: 30, cut: true, pos: [3, 1, 4], look, fov: 40 }], cInf: [4, 4] }) }, P);
      for (let f = 1; f < 90; f++) assert.equal(sprung((x) => cam(1, x), f) > 0.5, f === 30, `Bild ${f}`);
    });
    await t.test("creep und punch zoomen hinein, nie hinaus; drift geht zum Motiv", () => {
      for (const z of [{ creep: 0.001 }, { punch: [40] }]) { const cam = camOf({ 1: shot({ ...fest, ...z }) }, P); for (let f = 1; f < 90; f++) assert.ok(cam(1, f).fov <= cam(1, f - 1).fov + 1e-9); assert.ok(cam(1, 89).fov < cam(1, 0).fov); }
      const cam = camOf({ 1: shot({ ...fest, drift: [0, 0, 0.3] }) }, P);
      assert.ok(cam(1, 89).pos[2] < cam(1, 0).pos[2]);
    });
    await t.test("mit Drehautomatik: nur gültige Zahlen und keine Sprünge (Winkel nicht festgelegt)", () => {
      const cam = camOf({ 1: shot() }, P); for (let f = 1; f < 90; f++) { gueltig(cam(1, f)); assert.ok(sprung((x) => cam(1, x), f) < 0.01); }
    });
  });
}
