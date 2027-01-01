// Bewegungstest E: dieselben Zeitpunkte wie Test C, neu inszeniert. Kein Render.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buehneFuer } from "../scripts/skizze.mjs";
import { kontakte } from "../scripts/kontakte_pruefen.mjs";
import { regiefehler } from "../scripts/bild_pruefen.mjs";
import { SvgFlaeche } from "../scripts/figurenblatt.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
const P = "projects/bewegungstest_e/shots.json", E = JSON.parse(readFileSync(P, "utf8")), C = JSON.parse(readFileSync("projects/bewegungstest/shots.json", "utf8"));
const M = await laden(`export * from "./src/lib/figur.ts"; export { alsE, zeichneE } from "./src/lib/figur_e.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { aufKarte } from "./src/lib/spiel.ts";`), X = await buehneFuer(P);
const S = Array.from({ length: E.ende.bild }, (_, f) => { const s = X.stand(f); return { id: s.id, auge: s.auge, ort: s.S.ort, figuren: Object.fromEntries(s.figuren.map(({ K, h }) => [K.wer, { K, h }])) }; });

test("Gleich lang, gleiche Orte und gleiche Zeitpunkte wie Test C, höchstens 10 Sekunden", () => {
  assert.equal(E.figuren, "E"); assert.deepEqual(E.ende, C.ende); assert.ok(E.ende.bild <= 300); for (const [n, e] of Object.entries(C.ereignisse)) assert.deepEqual(E.ereignisse[n], e, n);
  E.shots.forEach((s, i) => { const c = C.shots[i]; assert.deepEqual([s.ab, s.place, s.light], [c.ab, c.place, c.light]); assert.deepEqual(s.cast.map((x) => [x.who, x.at]), c.cast.map((x) => [x.who, x.at])); });
});
test("Kontakte und Bildaufbau ohne Fehler", async () => {
  assert.deepEqual((await kontakte(X)).fehler, []); for (const i of [0, 1, 2]) assert.deepEqual((await regiefehler(X, X.M.SHOTS[i], X.M.plan.shots[i])).fehler, [], `Einstellung ${i + 1}`);
});
test("Der Blick zeigt im Bild auf das Ziel", () => {
  for (const [f, wer, ziel] of [[20, "robert", "funkgeraet.skala"], [38, "robert", "funkgeraet.skala"], [80, "robert", "funkgeraet.skala"], [50, "langer", "funkgeraet.skala"], [90, "langer", "funkgeraet.skala"], [143, "filialleiter", "tuerschloss.loch"], [190, "filialleiter", "tuerschloss.loch"], [235, "wachtmeister", "ort.loch"], [270, "wachtmeister", "ort.loch"], [245, "filialleiter", "ort.loch"], [268, "kommissar", "ort.loch"], [292, "kommissar", "filialleiter.kopf"]]) {
    const s = S[f], { K, h } = s.figuren[wer], k = M.gelenke(h).kopf, z = M.aufKarte(K.pos, K.k, s.auge, s.ort(ziel)), w = Math.atan2(z[1] - k[1], z[0] - k[0]) - Math.atan2(h.blick[1], h.blick[0]), ab = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 57.3; assert.ok(ab < 12 && Math.hypot(...h.blick) > 0.5, `${wer} bei ${f}: ${ab.toFixed(0)} Grad daneben`);
  }
});
test("Keine Braue verschwindet unter Haar oder Helm", () => {
  for (const [n, o0] of Object.entries(E.people)) { const o = M.alsE(o0); for (const [m, miene] of Object.entries(M.MIENEN)) for (const dreh of [-60, -30, 0, 30, 60]) { const h = { ...M.STAND, miene, statur: o.statur, rundum: true, kopf: { ...M.STAND.kopf, dreh } }; for (const b of M.zeichneE(new M.Pen(new SvgFlaeche()), o, h, "alles", -2, 0, M.gelenke(h)).brauen) assert.ok(b.oben >= b.rand, `${n}, ${m}, ${dreh} Grad`); } }
});
test("Arme klappen nicht um, der Bauch hängt nach und kommt zur Ruhe", () => {
  let haengt = 0; for (let f = 1; f < S.length; f++) if (S[f].id === S[f - 1].id) for (const [n, { h }] of Object.entries(S[f].figuren)) { const v = S[f - 1].figuren[n].h; haengt = Math.max(haengt, Math.abs(h.folge.rumpf)); for (const q of ["links", "rechts"]) assert.ok(Math.hypot(...[0, 1].map((i) => h.folge.bogen[q][i] - v.folge.bogen[q][i])) < 50, `${n} ${q} bei ${f}`); }
  assert.ok(haengt > 5); assert.ok(Math.abs(S[296].figuren.wachtmeister.h.folge.rumpf) < 1.5);
});
test("Die drei am Loch reagieren nacheinander", () => {
  const ab = (wer) => { for (let f = 219; f < 297; f++) { const a = S[217].figuren[wer].h, b = S[f].figuren[wer].h; if (Math.hypot(a.blick[0] - b.blick[0], a.blick[1] - b.blick[1]) > 0.4) return f; } return 999; }, w = ab("wachtmeister"), g = ab("filialleiter"), k = ab("kommissar"); assert.ok(w + 6 < g && g + 6 < k && k < 260, `${w} ${g} ${k}`);
});
test("Nach dem Loslassen verschwindet der Arm nicht hinter dem Körper", () => { for (let f = 33; f < 45; f++) assert.equal(S[f].figuren.robert.h.rechts.vor, 0, `Bild ${f}`); });
