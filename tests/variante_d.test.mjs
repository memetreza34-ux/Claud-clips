// Variante D (Strichfiguren): eigene Zeichnung, sonst dieselbe Rechnung wie C. Kein Render.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buehneFuer } from "../scripts/skizze.mjs";
import { kontakte } from "../scripts/kontakte_pruefen.mjs";
import { regiefehler } from "../scripts/bild_pruefen.mjs";
import { SvgFlaeche } from "../scripts/figurenblatt.mjs";
import { reaktion } from "../scripts/gefuehle.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
const D = JSON.parse(readFileSync("projects/variante_d/shots.json", "utf8")), C = JSON.parse(readFileSync("projects/bewegungstest/shots.json", "utf8"));
const M = await laden(`export * as A from "./src/sets/auftritt.ts"; export * from "./src/lib/figur.ts"; export { alsD, CREME } from "./src/lib/figur_d.ts"; export { spieleReaktionen } from "./src/sets/clip.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export * as THREE from "three";`);
const male = (o, h, lage = "alles", opts = {}) => { const g = new SvgFlaeche(); M.zeichneFigur(new M.Pen(g), o, h, lage, { seed: 11, ...opts }); return g.svg(); };

test("D und C zeigen dieselben Einstellungen: nur Figurenstil und Roberts Pullover sind anders", () => {
  const ohne = ({ figuren, people, ...r }) => r; assert.deepEqual(ohne(D), ohne(C)); assert.equal(D.figuren, "D");
});
test("alsD: cremeweißer Kopf, dunkle Haut bleibt dunkel, zweimal anwenden ändert nichts", () => {
  const r = M.alsD(D.people.robert), w = M.alsD(D.people.wachtmeister); assert.equal(r.skin, M.CREME); assert.notEqual(w.skin, M.CREME); assert.deepEqual(M.alsD(r), r); assert.equal(D.people.robert.stil, undefined);
});
test("Jede Person zeichnet aus jeder Richtung und in jeder Miene gültige Zahlen", () => {
  for (const o of Object.values(D.people).map(M.alsD)) { for (let g = -180; g <= 180; g += 15) assert.doesNotMatch(male(o, { ...M.STAND, dreh: g, rundum: true, kopf: { ...M.STAND.kopf, dreh: g } }), /NaN|Infinity/, `${g} Grad`); for (const [n, miene] of Object.entries(M.MIENEN)) assert.doesNotMatch(male(o, { ...M.STAND, miene }), /NaN|Infinity/, n); }
});
test("Zehn Gefühle: in D zeichnet jedes ein anderes Bild", () => {
  const o = M.alsD(D.people.robert), B = ["ueberrascht", "erschrickt", "misstraut", "konzentriert", "neugierig", "verlegen", "freut_sich", "aergert_sich", "fuerchtet_sich", "erleichtert"].map((r) => male(o, { ...M.STAND, miene: reaktion(M, o, r, 34).miene })); const ohneNr = B.map((s) => s.replace(/[vc]\d+/g, "")); assert.equal(new Set(ohneNr).size, 10);
});
test("Lagen: Arm und Finger fehlen im Körper und liegen auf eigener Karte", () => {
  const o = M.alsD(D.people.robert), h = { ...M.STAND, rechts: { ...M.STAND.rechts, griff: "henkel" } }; assert.ok(male(o, h, "koerper", { lagen: ["rechts"] }).length < male(o, h).length); assert.ok(male(o, h, "finger_rechts").includes("<path")); assert.notEqual(male(o, h, "arm_rechts"), male(o, h, "finger_rechts"));
});
test("Die drei Szenen bestehen Kontakt- und Bildprüfung auch mit Strichfiguren", async () => {
  const X = await buehneFuer("projects/variante_d/shots.json"); assert.deepEqual((await kontakte(X)).fehler, []); for (const i of [0, 1, 2]) assert.deepEqual((await regiefehler(X, X.M.SHOTS[i], X.M.plan.shots[i])).fehler, [], `Einstellung ${i + 1}`);
});
