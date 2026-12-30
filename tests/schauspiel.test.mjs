// Natürliche Bewegung: Formeln und die Vergleichshandlung aus mikrotest/figur, gerechnet mit echter Bühne und Kamera. Ob es lebendig wirkt, sagt nur der Film.
import test from "node:test";
import assert from "node:assert/strict";
import { buehneVon, zeichne } from "../scripts/bewegungsbogen.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
const M = await laden(`export * from "./src/lib/schauspiel.ts"; export { checkPlan } from "./src/sets/clip.ts"; export { LIBRARY } from "./src/sets/index.ts";`), TEILE = ["kopf", "rumpf", "schulter", "becken", "hand", "trage"];
const [ALT, NEU] = await Promise.all(["vorher", "nachher"].map((n) => buehneVon(`mikrotest/figur/${n}.ts`))), d = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const reihe = (X) => Array.from({ length: X.ende }, (_, f) => { const s = X.stand(f), { K, h } = s.figuren[0]; return { f, K, h, j: X.M.gelenke(h), hand: X.M.imRaum(K.pos, K.k, s.auge, h.links.zu, h.links.vor).toArray(), griff: s.S.ort("tasse.henkel") }; });
const alt = reihe(ALT), neu = reihe(NEU), paare = (R) => R.slice(1).map((b, i) => [R[i], b]);

test("Feder: geschlossene Formel stimmt mit schrittweiser Rechnung überein", () => {
  for (const [D, w, z] of [[8, 0.5, 0.7], [16, 0.33, 0.82], [5, 0.9, 0.64]]) { let x = 0, v = 0; const n = 2000;
    for (let i = 0; i < 40 * n; i++) { const p = Math.min(1, i / n / D), r = p * p * (3 - 2 * p); v += (w * w * (r - x) - 2 * z * w * v) / n; x += v / n; if ((i + 1) % (5 * n) === 0) assert.ok(Math.abs(x - M.feder((i + 1) / n, D, w, z)) < 2e-3, `D ${D}, Bild ${(i + 1) / n}`); } }
});
test("Jeder Teil beginnt bei 0, kommt an, schwingt höchstens 9 % über und ist nach einer Sekunde still", () => {
  for (const t of TEILE) for (const fuehrt of ["blick", "kraft"]) for (const D of [4, 7, 12, 20, 40]) { const u = (f, hol = 0) => M.antwort(t, f, D, { fuehrt, hol });
    assert.equal(u(0), 0); const l = Array.from({ length: D + 60 }, (_, f) => u(f)); assert.ok(Math.max(...l) < 1.09, `${t} ${D}: ${Math.max(...l)}`); assert.ok(Math.min(...l) >= -1e-9); assert.ok(u(D) > 0.7, `${t} ${fuehrt} ${D} bei Ende ${u(D)}`); assert.ok(l.slice(D + 30).every((x) => Math.abs(x - 1) < 0.004), `${t} ${D} schwingt zu lange`); }
});
test("Ausholen geht erst zurück, ein Reflex holt nie aus", () => {
  const tief = (D) => Math.min(...Array.from({ length: D }, (_, f) => M.antwort("hand", f, D, { hol: 1 }))); assert.ok(tief(16) < -0.05 && tief(16) > -0.14, `${tief(16)}`); assert.ok(tief(7) >= 0);
});
test("Reihenfolge: Bei einer Reaktion gehen die Augen vor, dann Kopf, Rumpf, Hand; bei Kraft beginnt das Becken", () => {
  const halb = (t, fuehrt) => { for (let f = 0; f < 60; f += 0.1) if (M.antwort(t, f, 14, { fuehrt }) >= 0.3) return f; };
  const b = ["augen", "kopf", "rumpf", "hand"].map((t) => halb(t, "blick")); assert.deepEqual([...b].sort((x, y) => x - y), b); assert.ok(halb("becken", "kraft") < halb("becken", "blick"));
});
test("Vergleich: Handlung und Endhaltung sind in beiden Fassungen dieselben", () => {
  for (const f of [70, 150, 235]) assert.ok(d(alt[f].j.kopf, neu[f].j.kopf) < 14 && d(alt[f].j.becken, neu[f].j.becken) < 14, `Bild ${f}`);
});
test("Hand bleibt am Henkel, kein Glied überdehnt", () => {
  for (const r of neu) { if (r.f >= 40 && r.f < 198) assert.ok(d(r.hand, r.griff) < 0.001, `Bild ${r.f}`); for (const x of [...r.j.beine, r.j.links, r.j.rechts]) assert.ok(x.zug <= 1, `Bild ${r.f}: ${x.zug}`); }
});
test("Stehender Fuß rutscht nie, immer steht mindestens einer; vorher rutschten sie", () => {
  const rutscht = (R) => Math.max(...paare(R).flatMap(([a, b]) => b.K.fuesse.map((q, i) => (q.steht && a.K.fuesse[i].steht ? d(q.bei, a.K.fuesse[i].bei) : 0))));
  assert.ok(rutscht(neu) < 1e-9); assert.ok(rutscht(alt) > 0.01); for (const r of neu) assert.ok(r.K.fuesse.some((q) => q.hoch < 0.003) && r.K.fuesse.every((q) => q.hoch >= -1e-9), `Bild ${r.f}`);
});
test("Ellbogen und Knie springen nicht um", () => {
  const sprung = (R, g) => Math.max(...paare(R).map(([a, b]) => d(g(a), g(b)))); for (const q of ["links", "rechts"]) assert.ok(sprung(neu, (r) => r.j[q].e) < 110, `${q} ${sprung(neu, (r) => r.j[q].e)}`); assert.ok(sprung(alt, (r) => r.j.rechts.e) > 180); for (const i of [0, 1]) assert.ok(sprung(neu, (r) => r.j.beine[i].k) < 32);
});
test("Bewusster Stillstand ist wirklich still, sonst atmet die Figur", () => {
  const weg = (a, b, k) => Math.max(...paare(neu.slice(a, b)).map(([x, y]) => d(k(x), k(y)))); for (const k of [(r) => r.j.kopf, (r) => r.j.becken, (r) => r.j.rechts.h]) assert.ok(weg(146, 156, k) < 0.2, `${weg(146, 156, k)}`); assert.ok(d(neu[66].j.kopf, neu[80].j.kopf) > 0.5);
});
test("Gesicht: Lider und Mund laufen in Stufen, bleiben in ihren Grenzen, und die Figur blinzelt", () => {
  for (const [a, b] of paare(neu)) { for (const i of [0, 1]) assert.ok(b.h.miene.lid[i] >= 0 && b.h.miene.lid[i] <= 1 && Math.abs(a.h.miene.lid[i] - b.h.miene.lid[i]) < 0.3); assert.ok(b.h.miene.mund.offen >= 0 && Math.abs(a.h.miene.mund.offen - b.h.miene.mund.offen) < 0.45, `Bild ${b.f}`); }
  assert.ok(neu.some((r) => r.h.zu === 1)); assert.ok(alt.every((r) => r.h.zu === 0)); assert.ok(neu.slice(116, 156).every((r) => r.h.zu === 0), "im Schreck bleiben die Augen offen");
});
test("Bilder in zufälliger Reihenfolge ergeben dasselbe", async () => {
  const soll = neu.map((r) => zeichne(NEU, r.f)), Y = await buehneVon("mikrotest/figur/nachher.ts"); for (const f of neu.map((r) => r.f).sort((a, b) => ((a * 7919) % 241) - ((b * 7919) % 241))) assert.equal(zeichne(Y, f), soll[f]);
});
test("Plan: Tippfehler und Felder ohne natürliche Bewegung fallen auf", () => {
  const p = (oben, on) => M.checkPlan({ fassung: 2, look: "wal", ...oben, shots: [{ place: "kueche", light: "day", cast: [{ who: "hausherr", at: "mitte", haltung: {}, on: [{ word: "@x", haltung: { beuge: 3 }, ...on }] }] }] }, { fassung: 2, beat: () => 5 }, M.LIBRARY).join("\n");
  assert.equal(p({ bewegung: "natuerlich" }, { still: true, hol: 0.5, fuehrt: "blick" }), ""); assert.match(p({ bewegung: "natürlich" }), /bewegung/); assert.match(p({}, { still: true }), /brauchen/); assert.match(p({ bewegung: "natuerlich" }, { hol: 2 }), /hol 2/); assert.match(p({ bewegung: "natuerlich" }, { fuehrt: "fuss" }), /fuehrt/);
});
