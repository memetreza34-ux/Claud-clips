// Spielende Figur: Gelenke, Griff im Raum, Blick, Prüfung der Plan-Felder. Ob es gut aussieht, sagt nur das Bild.
import test from "node:test";
import assert from "node:assert/strict";
import { laden } from "../scripts/ts_bundle.mjs";
import * as THREE from "three";
const M = await laden(`export * from "./src/lib/figur.ts"; export * from "./src/lib/spiel.ts"; export * from "./src/sets/requisiten.ts"; export { spielstand, spielHaltung, koerperpunkt } from "./src/sets/place.ts";`);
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
/** Stellwerk: Ereignisse mit festen Bildern, sonst nichts */
const uhr = (zeiten) => ({ T: { beat: (_, n) => zeiten[n] } }), folge = (...on) => ({ who: "a", at: "b", haltung: { beuge: 0 }, on: on.map(([word, beuge, dauer]) => ({ word, haltung: { beuge }, dauer })) });
const beuge = (w, c) => (f) => M.spielHaltung(M.spielstand(w, 1, f, c)).beuge;
test("Übergang beginnt beim Ereignis und endet nach der Dauer", () => {
  const b = beuge(uhr({ "@x": 20 }), folge(["@x", 10, 10]));
  assert.deepEqual([19, 20, 25, 30, 99].map(b), [0, 0, 5, 10, 10]);
});
test("Überlappende Wechsel laufen ohne Sprung weiter, egal in welcher Reihenfolge sie im Plan stehen", () => {
  const w = uhr({ "@x": 20, "@y": 25, "@z": 27 }), x = ["@x", 10, 10], y = ["@y", 20, 10], z = ["@z", -5, 6];
  for (const [c, ziel, max] of [[folge(x, y), 20, 3], [folge(x, y, z), -5, 6]]) {
    const b = beuge(w, c); for (let f = 15; f < 45; f++) assert.ok(Math.abs(b(f + 1) - b(f)) < max, `Sprung nach Bild ${f}: ${b(f)} auf ${b(f + 1)}`);
    assert.equal(b(45), ziel);
  }
  const b = beuge(w, folge(x, y)); assert.ok(Math.abs(b(24) - 3.52) < 1e-9); assert.ok(Math.abs(b(25) - 5) < 1e-9);
  const vor = beuge(w, folge(x, y, z)), rueck = beuge(w, folge(z, y, x)); for (let f = 15; f < 45; f++) assert.equal(vor(f), rueck(f));
  const kurz = uhr({ "@x": 20, "@y": 60 }), g = beuge(kurz, folge(x, y)); assert.deepEqual([40, 60, 65, 70].map(g), [10, 10, 15, 20]);
});
test("Kamera und Schärfe auf eine Hand gleiten mit, wenn die Hand zum Ding wechselt", () => {
  const w = { ...uhr({ "@x": 20 }), def: { marks: { b: { x: 0, z: 0 } } }, people: {}, plans: [{ requisiten: [{ was: "tasse", bei: [-0.6, 0.79, 0.3] }] }] }, c = { who: "a", at: "b", haltung: {}, on: [{ word: "@x", haltung: { links: { an: "tasse.henkel" } }, dauer: 10 }] };
  const p = (f) => M.koerperpunkt(w, 1, f, c, "hand_l").pos; for (let f = 18; f < 32; f++) assert.ok(Math.hypot(...p(f + 1).map((x, i) => x - p(f)[i])) < 0.12, `Sprung nach Bild ${f}`);
  nah(p(30), [-0.464, 0.868, 0.3]);
});
test("dauer ist eine ganze Zahl ab 1, alles andere wird abgewiesen", () => {
  for (const d of [0, -3, 2.5, NaN, Infinity, "7", null]) { assert.throws(() => M.spielstand(uhr({ "@x": 20 }), 1, 20, folge(["@x", 10, d])), /dauer/, String(d)); }
  assert.deepEqual([20, 21].map(beuge(uhr({ "@x": 20 }), folge(["@x", 10, 1]))), [0, 10]);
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
test("Requisiten brauchen Fassung 2 und Look, auch ohne spielende Figur; dauer wird beim Laden geprüft", async () => {
  const { checkPlan, LIBRARY } = await laden(`export { checkPlan } from "./src/sets/clip.ts"; export { LIBRARY } from "./src/sets/index.ts";`);
  const pruef = (kopf, shot) => checkPlan({ ...kopf, shots: [{ place: "kueche", light: "day", ...shot }] }, { fassung: kopf.fassung, beat: () => 0 }, LIBRARY), tasse = { requisiten: [{ was: "tasse", bei: [-0.6, 0.79, -0.6] }] };
  for (const kopf of [{ fassung: 2 }, {}, { look: "wal" }]) assert.match(pruef(kopf, tasse).join("\n"), /requisiten.*look/, JSON.stringify(kopf));
  assert.deepEqual(pruef({ fassung: 2, look: "wal" }, tasse), []); assert.deepEqual(pruef({ fassung: 2 }, {}), []); assert.deepEqual(pruef({}, {}), []);
  const cast = (dauer) => ({ cast: [{ who: "hausherr", at: "tisch_rechts", haltung: {}, on: [{ word: "@x", haltung: { beuge: 3 }, dauer }] }] });
  assert.deepEqual(pruef({ fassung: 2, look: "wal" }, cast(5)), []); for (const d of [0, -1, 1.5]) assert.match(pruef({ fassung: 2, look: "wal" }, cast(d)).join(), /dauer/);
});
test("Gehaltenes Ding verschwindet mit seiner Figur und kommt mit ihr wieder, stehende Dinge bleiben", async () => {
  const B = await laden(`export { regie } from "./src/lib/regie.ts"; export { PlaceWorld } from "./src/sets/place.ts"; export { LIBRARY } from "./src/sets/index.ts";`);
  const plan = { fassung: 2, look: "wal", shots: [{ place: "kueche", light: "day", requisiten: [{ was: "henkel", hand: "hausherr.links" }, { was: "tasse", bei: [-0.6, 0.79, -0.6] }], cast: [{ who: "hausherr", at: "tisch_rechts", haltung: {}, on: [{ word: "@weg", hide: true }, { word: "@da", show: true }] }] }] };
  const w = Object.create(B.PlaceWorld.prototype), zeit = { "@weg": 10, "@da": 20 };
  Object.assign(w, { def: B.LIBRARY.kueche, plans: plan.shots, people: {}, T: { beat: (_, n) => zeit[n] }, root: new THREE.Group(), kamera: cam.clone(), dinge: new Map() });
  const da = (f) => { w.stage(1, f, 0); return [...w.dinge].map(([r, g]) => [r.was, g.visible]); };
  assert.deepEqual(Object.fromEntries(da(5)), { henkel: true, tasse: true }); assert.deepEqual(Object.fromEntries(da(15)), { henkel: false, tasse: true }); assert.deepEqual(Object.fromEntries(da(25)), { henkel: true, tasse: true });
  plan.shots[0].cast[0].hidden = true; w.dinge.clear(); assert.equal(Object.fromEntries(da(5)).henkel, false, "von Anfang an ausgeblendet");
});
test("Ohne Rand keine Hülle: Kaffeespiegel, Tassenrand und Boden sind je ein Netz", () => {
  const huellen = (was) => { let n = 0; M.baueRequisit({ was, bei: [0, 0, 0] }).traverse((o) => { if (o.isMesh && o.material.side === THREE.BackSide) n++; }); return n; };
  assert.equal(huellen("tasse"), 2); assert.equal(huellen("tasse_ohne_henkel"), 3);
});
test("Jedes Requisit lässt sich bauen und hat endliche Maße", () => {
  for (const was of Object.keys(M.REQUISITEN)) { const g = M.baueRequisit({ was, bei: [0, 0, 0] }), b = new THREE.Vector3(); g.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(b); assert.ok(b.toArray().every(Number.isFinite) && b.length() > 0, was); } }); }
});
test("Körperteile laufen einzeln: Augen sind fertig, während der Rumpf noch unterwegs ist; Handbogen endet am Ziel", () => {
  const T = { beat: (_, n) => ({ "@a": 10, "@b": 12 })[n] }, c = { who: "x", haltung: { beuge: 0, blick: [0, 0], links: { zu: [200, 600] } }, on: [{ word: "@a", dauer: 20, haltung: { beuge: 10, links: { zu: [100, 400], bogen: [0, -40] } } }, { word: "@b", dauer: 3, haltung: { blick: [1, 0] } }] };
  const h = (f) => M.spielHaltung(M.spielstand({ T }, 1, f, c));
  assert.equal(h(15).blick[0], 1); assert.ok(h(15).beuge > 0 && h(15).beuge < 5);
  nah(h(20).links.zu, [150, 460]); nah(h(30).links.zu, [100, 400]); nah(h(10).links.zu, [200, 600]);
});
test("Impuls hinterlässt nichts, Lidschlag ist danach vorbei", () => {
  const T = { beat: () => 0 }, c = { who: "x", haltung: { zu: 0 }, on: [{ word: "@a", dauer: 6, kurve: "impuls", haltung: { zu: 1 } }] }, z = (f) => M.spielHaltung(M.spielstand({ T }, 1, f, c)).zu;
  assert.ok(z(3) > 0.99); assert.ok(z(6) < 1e-9); assert.ok(z(50) < 1e-9);
});
test("Hand am bewegten Ding: Griffpunkt folgt der Bahn", () => {
  const r = [{ was: "tasse", bahn: (f) => ({ bei: [f, 0, 0], dreh: [0, 0, 90] }) }]; nah(M.requisitPunkt(r, "tasse.henkel", 2), [2 - 0.078, 0.136, 0]);
});
test("Mikrotest: Tasse, Henkel und Hand gehen ohne Sprung ineinander über, nichts fällt durch den Tisch", async () => {
  const A = await laden(`export * from "./mikrotest/ablauf.ts";`), weg = (a, b) => Math.hypot(...a.bei.map((x, i) => x - b.bei[i]));
  assert.ok(weg(A.tasse(A.KNACK), A.haengt(A.KNACK)) < 1e-6); assert.ok(weg(A.haengt(A.BRUCH), A.faellt(A.BRUCH)) < 1e-6);
  for (let f = A.KNACK; f <= A.BRUCH; f++) nah(A.henkel(f).bei, M.requisitPunkt([{ was: "tasse", bahn: A.tasse }], "tasse.henkel", f));
  for (let f = A.BRUCH; f <= A.TREFFER; f++) { const o = A.faellt(f), g = M.baueRequisit({ was: "tasse_ohne_henkel", bei: o.bei, dreh: o.dreh }); g.updateMatrixWorld(true); assert.ok(new THREE.Box3().setFromObject(g).min.y > 0.77, `Bild ${f}`); }
  for (let f = 0; f < A.ENDE; f++) for (const s of [A.luft(f), A.lache(f), A.vorn(f), A.boden(f)]) assert.ok(s.length <= 72 && s.flat().every(Number.isFinite) && s.every((x) => x[2] >= 0 && x[5] >= 0), `Bild ${f}`);
});
