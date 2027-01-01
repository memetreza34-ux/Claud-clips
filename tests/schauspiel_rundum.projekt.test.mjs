// Rundumansicht, Reaktionen, Werkzeugspitze, Lesefläche und Bildprüfung an den Vergleichsszenen (projects/bankraub/vergleich.json). Reine Rechnung, kein Render.
import assert from "node:assert/strict"; import test from "node:test"; import { readFileSync } from "node:fs";
import { bildPruefen, blickwinkel, koepfe, schrift } from "../scripts/bild_pruefen.mjs"; import { buehneFuer } from "../scripts/skizze.mjs"; import { handlungPruefen, kontakte, luecken, spitzen } from "../scripts/kontakte_pruefen.mjs"; import { laden } from "../scripts/ts_bundle.mjs";

const PLAN = "projects/bankraub/vergleich.json", X = await buehneFuer(PLAN), wer = (f, w) => X.stand(f).figuren.find((x) => x.K.wer === w);
const Q = await laden(`export * from "./src/lib/reaktion.ts"; export * from "./src/lib/leseflaeche.ts"; export * from "./src/lib/figur.ts"; export { haltungAus } from "./src/lib/spiel.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export * as THREE from "three";`);

test("Richtung gilt im Raum: über die Schulter von hinten, Partner von vorn, aus derselben Kamera", () => {
  const w = Object.fromEntries(blickwinkel(X, 60).map((x) => [x.wer, x.seite])); assert.ok(w.robert < 60 && w.langer < 60, JSON.stringify(w));
  const K = wer(60, "kommissar"), A = X.M.A.ausrichtung(X.stand(60).w, 1, 60, K.K.c), zu = (Math.atan2(X.stand(60).auge.x - K.K.pos[0], X.stand(60).auge.z - K.K.pos[2]) * 180) / Math.PI; assert.ok(Math.abs(((zu - A.koerper + 540) % 360) - 180) > 120, "der Kommissar steht mit dem Rücken zu uns");
});
test("das Loch: drei Figuren reagieren zu drei Zeiten und verschieden", () => {
  const miene = (f, w) => JSON.stringify(wer(f, w).h.miene.mund), erst = (w) => { const ruhe = miene(205, w); for (let f = 206; f < 300; f++) if (miene(f, w) !== ruhe) return f; return Infinity; };
  const z = ["wachtmeister", "kommissar", "filialleiter"].map(erst); assert.ok(z[0] < z[1] && z[0] < z[2] && z.every(Number.isFinite), z.join());
  const p = ["wachtmeister", "kommissar", "filialleiter"].map((w) => { const h = wer(252, w).h; return [h.links.zu, h.rechts.zu, h.neige, h.kopf.nick].flat().map(Math.round).join(); }); assert.equal(new Set(p).size, 3);
});
test("Reaktionen: gleich bei gleicher Eingabe, anders je nach Wesen und Wiederholung", () => {
  const spiel = (wesen, mal = 0) => JSON.stringify(Q.reagiere({ reaktion: "erschrickt", wer: "a", ab: "@x", ziel: [0, 0, 0] }, { haltung: {}, sitzt: false, hand: { links: "frei", rechts: "frei" }, winkel: () => ({ dreh: 30, nick: 10 }) }, Q.wesenVon(wesen), mal, 3));
  assert.equal(spiel("nervoes"), spiel("nervoes")); assert.notEqual(spiel("nervoes"), spiel("gelassen")); assert.notEqual(spiel("nervoes"), spiel("nervoes", 1));
});
test("Schlüsselspitze trifft das Schloss und wird auch ohne „handlungen“ geprüft", async () => {
  const Y = await buehneFuer(PLAN), l = spitzen(Y); assert.equal(l.length, 1); assert.deepEqual(l.flatMap((h) => handlungPruefen(Y, h)), []); assert.equal(kontakte(Y).fehler.length, 0);
  assert.match(handlungPruefen(Y, { ...l[0], an: "ort.handrad" }).join(), /trifft das Ziel nicht/);
  const on = Y.M.plan.shots[1].cast.find((c) => c.who === "filialleiter").on; delete on.find((o) => o.haltung.rechts?.mit).haltung.rechts.mit; assert.match(luecken(Y).hinweise.join("\n"), /UNGEPRÜFT.*schluesselbund/);
});
test("Lesefläche: kopiert das Material, begrenzt das Licht im Shader, lässt das Original in Ruhe", () => {
  const T = Q.THREE, m = new T.MeshLambertMaterial({ map: new T.Texture() }), o = new T.Mesh(new T.PlaneGeometry(1, 1), m), vor = m.onBeforeCompile; Q.alsLeseflaeche(o); assert.notEqual(o.material, m); assert.equal(m.onBeforeCompile, vor);
  const s = { fragmentShader: "#include <opaque_fragment>", uniforms: {} }; o.material.onBeforeCompile(s, null); assert.match(s.fragmentShader, /clamp\( licht, 0\.550, 0\.860 \)/); assert.ok(Q.LESELICHT.oben < 1, "unter der Schwelle des Leuchtens");
});
test("versprochene Schrift: zu klein ist ein Fehler, nicht genannt ein Hinweis, Nebensache keins von beiden", async () => {
  const Y = await buehneFuer(PLAN), sh = Y.M.SHOTS[0], p = Y.M.plan.shots[0]; assert.deepEqual(schrift(Y, sh), { fehler: [], hinweise: [] });
  p.lesen[0].wichtig = true; assert.match(schrift(Y, sh).fehler.join("\n"), /Großbuchstaben .* nötig 2\.5 %/); p.lesen = []; assert.match(schrift(Y, sh).hinweise.join(), /block trägt Schrift/);
});
test("Bildprüfung sieht den mitspielenden Kopf am Rand und die fehlende Begründung", async () => {
  const k = await koepfe(X, 256); assert.ok(k.find((x) => x.wer === "wachtmeister").rand > 0.3); const b = X.M.plan.shots[2].blickwinkel; delete X.M.plan.shots[2].blickwinkel; const e = await bildPruefen(X, [3]); X.M.plan.shots[2].blickwinkel = b; assert.match(e.hinweise.join("\n"), /„blickwinkel“ fehlt/); assert.match(e.hinweise.join("\n"), /wachtmeister: spielt mit, aber/); assert.equal(e.fehler.length, 0);
});
test("Variante B ändert nur die Zeichnung, nicht die Haltung", () => { const s = readFileSync("src/videos/bankraub/vergleich.tsx", "utf8"); assert.match(s, /schlicht = true/); const a = X.stand(80).figuren.map((x) => x.h); for (const p of Object.values(X.M.plan.people)) p.schlicht = true; assert.deepEqual(X.stand(80).figuren.map((x) => x.h), a); for (const p of Object.values(X.M.plan.people)) delete p.schlicht; });
