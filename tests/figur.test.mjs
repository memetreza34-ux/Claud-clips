// Spielende Figur: Gelenke, Griff im Raum, Blick, Prüfung der Plan-Felder. Ob es gut aussieht, sagt nur das Bild.
import test from "node:test";
import assert from "node:assert/strict";
import { laden } from "../scripts/ts_bundle.mjs";
import * as THREE from "three";
const M = await laden(`export * from "./src/lib/figur.ts"; export * from "./src/lib/spiel.ts"; export * from "./src/sets/requisiten.ts"; export { spielstand } from "./src/sets/place.ts";`);
const cam = new THREE.Vector3(0.4, 1.36, 2.1), pos = [0.2, 0, -0.95], nah = (a, b, d = 1e-6) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < d, `${a} statt ${b}`));
/** Sehstrahl von der Kamera, unabhängig von der Entfernung */
const strahl = (v) => new THREE.Vector3(...v).sub(cam).normalize().toArray();

test("Hand am Ding: Der gezeichnete Punkt liegt im Bild genau auf dem Griffpunkt, auch auf den Karten davor und dahinter", () => {
  for (const X of [[-0.6, 0.86, -0.62], [0.5, 1.4, -1.3], [-0.2, 0.81, -0.42]]) for (const s of [1, 0.8]) {
    const p = M.aufKarte(pos, s, cam, X);
    for (const vor of [0, -0.02, 0.05]) nah(strahl(M.imRaum(pos, s, cam, p, vor).toArray()), strahl(X));
  }
});
test("Griffpunkt der Tasse folgt Drehung und Größe", () => {
  nah(M.requisitPunkt([{ was: "tasse", bei: [1, 2, 3] }], "tasse.henkel"), [1.136, 2.078, 3]);
  nah(M.requisitPunkt([{ was: "tasse", bei: [1, 2, 3], dreh: [0, 90, 0], groesse: 2 }], "tasse.henkel"), [1, 2.156, 2.728]);
  assert.throws(() => M.requisitPunkt([{ was: "henkel", hand: "a.links" }], "henkel.mitte"), /gehalten/);
});
test("Gelenke: Glieder behalten ihre Länge, die Hand erreicht ihr Ziel, gehobene Arme haben den Ellbogen unten", () => {
  const h = M.haltungAus({ dreh: -30, beuge: -15, links: { zu: [150, 420] }, rechts: { zu: [380, 640] } }), g = M.gelenke(h), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const a of [g.links, g.rechts]) { assert.ok(a.zug < 1); assert.ok(Math.abs(d(a.a, a.e) - d(a.e, a.h)) < 1e-6); }
  assert.deepEqual(g.links.h, [150, 420]); assert.ok(g.links.e[1] > g.links.h[1]);
  assert.ok(M.gelenke(M.haltungAus({ links: { zu: [-300, 400] } })).links.zug > 1, "zu weit weg wird gemeldet");
});
test("Blick geht zum Ding", () => {
  const b = (z) => M.haltungAus({ blick: { an: z } }, (p) => p).blick, k = M.gelenke(M.haltungAus({})).kopf;
  assert.ok(b([k[0] - 300, k[1]])[0] < -0.95); assert.ok(b([k[0], k[1] + 300])[1] > 0.95); assert.ok(Math.hypot(...b([k[0] + 900, k[1] + 900])) <= 1 + 1e-9);
});
test("Karten: Körper allein, greifende Hand mit Handfläche dahinter und Fingern davor", () => {
  const F = (griff, anker) => M.lagenVon({ haltung: M.haltungAus({ links: { griff } }), anker });
  assert.deepEqual(F("henkel", {}).map((l) => l.lage), ["koerper"]);
  const l = F("henkel", { links: [0, 1, 0] }); assert.deepEqual(l.map((x) => x.lage), ["koerper", "arm_links", "finger_links"]); assert.ok(l[1].vor < 0 && l[2].vor > 0);
  assert.deepEqual(F("flach", { links: [0, 1, 0] }).map((x) => x.lage), ["koerper", "arm_links"]);
});
test("Übergang zwischen zwei Haltungen beginnt beim Wort und endet nach der Dauer", () => {
  const c = { who: "a", at: "b", haltung: { beuge: 0 }, on: [{ word: "@x", haltung: { beuge: 10 }, dauer: 10 }] }, w = { T: { beat: () => 20 } }, s = (f) => M.spielstand(w, 1, f, c);
  assert.equal(s(19).nach.beuge, 0); assert.equal(s(20).u, 0); assert.equal(s(25).u, 0.5); assert.equal(s(30).u, 1); assert.equal(s(30).nach.beuge, 10);
  assert.equal(M.zwischen(M.haltungAus({ beuge: 0 }), M.haltungAus({ beuge: 10 }), 0.5).beuge, 5);
});
test("Tippfehler in haltung fallen auf", () => {
  assert.deepEqual(M.haltungFehler({ beuge: 3, miene: "ruhig", links: { an: "tasse.henkel", griff: "henkel" } }, [{ was: "tasse", bei: [0, 0, 0] }]), []);
  const e = M.haltungFehler({ beugen: 3, miene: "froh", links: { an: "tasse.ohr", griff: "faust" } }, [{ was: "tasse", bei: [0, 0, 0] }]).join("\n");
  for (const x of ["beugen", "froh", "ohr", "faust"]) assert.match(e, new RegExp(x));
});
test("Ohne Look gibt es keine haltung und die feste Tasse der Küche bleibt stehen", async () => {
  const B = await laden(`export { regie } from "./src/lib/regie.ts"; export { librarySets } from "./src/sets/clip.ts";`), Z = [{ id: 0, text: "Hallo.", start: 0, end: 1 }], W = [{ w: "Hallo.", s: 0, e: 1 }];
  const setze = (look, requisiten) => { const plan = { fassung: 2, ...(look && { look }), shots: [{ place: "kueche", zweck: "t", light: "day", kamera: [{ von: { pos: [0, 1.4, 2], look: [0, 1, -1], fov: 45 } }], requisiten, cast: [{ who: "hausherr", at: "tisch_rechts", haltung: { links: { an: "tasse.henkel" } } }] }] }, T = B.regie(Z, W, plan); return B.librarySets(plan, T, T.SHOTS); };
  const tasse = [{ was: "tasse", bei: [-0.6, 0.79, -0.6] }];
  assert.throws(() => setze(undefined, tasse), /look/); assert.throws(() => setze("wal", []), /tasse/); assert.throws(() => setze("wal", [{ was: "vase", bei: [0, 0, 0] }]), /vase/); assert.throws(() => setze("wal", [...tasse, { was: "henkel", hand: "niemand.links" }]), /niemand/);
  assert.ok(setze("wal", tasse).SETS);
});
test("Jedes Requisit lässt sich bauen und hat endliche Maße", () => {
  for (const was of Object.keys(M.REQUISITEN)) { const g = M.baueRequisit({ was, bei: [0, 0, 0] }), b = new THREE.Vector3(); g.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(b); assert.ok(b.toArray().every(Number.isFinite) && b.length() > 0, was); } }); }
});
