// Variante E (Strichfiguren mit weichem Körper): eigene Zeichnung, sonst dieselbe Rechnung wie C. Kein Render.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buehneFuer, lichtAuf, skizze } from "../scripts/skizze.mjs";
import { kontakte } from "../scripts/kontakte_pruefen.mjs";
import { regiefehler } from "../scripts/bild_pruefen.mjs";
import { SvgFlaeche } from "../scripts/figurenblatt.mjs";
import { reaktion } from "../scripts/gefuehle.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
const E = JSON.parse(readFileSync("projects/variante_e/shots.json", "utf8")), C = JSON.parse(readFileSync("projects/bewegungstest/shots.json", "utf8"));
const M = await laden(`export * as A from "./src/sets/auftritt.ts"; export * from "./src/lib/figur.ts"; export { alsE, CREME_E, gliedfarbe, TON } from "./src/lib/figur_e.ts"; export { hell, linear } from "./src/lib/figurlicht.ts"; export { spieleReaktionen } from "./src/sets/clip.ts"; export { Pen, INK } from "./src/videos/pigeon/toon.ts"; export * as THREE from "three";`);
const male = (o, h, lage = "alles", opts = {}) => { const g = new SvgFlaeche(); M.zeichneFigur(new M.Pen(g), o, h, lage, { seed: 11, ...opts }); return g.svg(); };

test("E und C zeigen dieselben Orte, Kameras und Standpunkte: anders sind nur Figuren und Spiel", () => {
  assert.equal(E.figuren, "E"); assert.equal(E.shots.length, C.shots.length);
  const ohne = ({ cast, reaktionen, ...r }) => r; E.shots.forEach((s, i) => { assert.deepEqual(ohne(s), ohne(C.shots[i])); assert.deepEqual(s.cast.map((c) => [c.who, c.at, c.richtung]), C.shots[i].cast.map((c) => [c.who, c.at, c.richtung])); });
});
test("alsE: cremeweißer Kopf, dunkle Haut bleibt dunkel, zweimal anwenden ändert nichts", () => {
  const r = M.alsE(E.people.robert), w = M.alsE(E.people.wachtmeister); assert.equal(r.skin, M.CREME_E); assert.notEqual(w.skin, M.CREME_E); assert.deepEqual(M.alsE(r), r); assert.equal(E.people.robert.stil, undefined);
});
test("Jede Person zeichnet aus jeder Richtung und in jeder Miene gültige Zahlen", () => {
  for (const o of Object.values(E.people).map(M.alsE)) { for (let g = -180; g <= 180; g += 15) assert.doesNotMatch(male(o, { ...M.STAND, dreh: g, rundum: true, kopf: { ...M.STAND.kopf, dreh: g } }), /NaN|Infinity/, `${g} Grad`); for (const [n, miene] of Object.entries(M.MIENEN)) assert.doesNotMatch(male(o, { ...M.STAND, miene }), /NaN|Infinity/, n); }
});
test("Zehn Gefühle: in E zeichnet jedes ein anderes Bild", () => {
  const o = M.alsE(E.people.robert), B = ["ueberrascht", "erschrickt", "misstraut", "konzentriert", "neugierig", "verlegen", "freut_sich", "aergert_sich", "fuerchtet_sich", "erleichtert"].map((r) => male(o, { ...M.STAND, miene: reaktion(M, o, r, 34).miene })); const ohneNr = B.map((s) => s.replace(/[vc]\d+/g, "")); assert.equal(new Set(ohneNr).size, 10);
});
test("Lagen: Arm und Finger fehlen im Körper und liegen auf eigener Karte", () => {
  const o = M.alsE(E.people.robert), h = { ...M.STAND, rechts: { ...M.STAND.rechts, griff: "henkel" } }; assert.ok(male(o, h, "koerper", { lagen: ["rechts"] }).length < male(o, h).length); assert.ok(male(o, h, "finger_rechts").includes("<path")); assert.notEqual(male(o, h, "arm_rechts"), male(o, h, "finger_rechts"));
});
test("Die drei Szenen bestehen Kontakt- und Bildprüfung auch mit Strichfiguren", async () => {
  const X = await buehneFuer("projects/variante_e/shots.json"); assert.deepEqual((await kontakte(X)).fehler, []); for (const i of [0, 1, 2]) assert.deepEqual((await regiefehler(X, X.M.SHOTS[i], X.M.plan.shots[i])).fehler, [], `Einstellung ${i + 1}`);
});
test("Keine Lichtkante an E, und alle Glieder bleiben so dunkel, dass das Figurenlicht sie nicht aufhellt", async () => {
  const X = await buehneFuer("projects/variante_e/shots.json"); let n = 0;
  for (const f of [92, 180, 262]) { await skizze(X, f, 54, 96); const s = await X.stand(f); for (const { K, h } of s.figuren) { const L = lichtAuf(X, s, K, h, X.leute[K.wer]); if (L) { n++; assert.ok(L.kante.farbe.every((x) => x === 0), `${K.wer} bei ${f}`); } } } assert.ok(n >= 6);
  for (const o of Object.values(E.people)) assert.ok(M.hell(M.linear(M.gliedfarbe(o.mantel ?? o.jacket, M.TON))) < 0.01);
});
