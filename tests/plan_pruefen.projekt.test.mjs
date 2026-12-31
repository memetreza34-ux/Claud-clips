// Prüfer vor dem Render (scripts/plan_pruefen.mjs) am echten Plan des Bankraubs v1. Dessen Fehler sind bekannt und dienen hier als Fallbeispiel:
// Schlüssel in der falschen Hand (Einstellung 27), stehendes Bild (Einstellung 37). Reine Rechnung, kein Render.
import assert from "node:assert/strict"; import test from "node:test";
import { buehneVon } from "../scripts/bewegungsbogen.mjs"; import { handlungPruefen, luecken } from "../scripts/kontakte_pruefen.mjs"; import { stillstand } from "../scripts/stillstand_pruefen.mjs"; import { pruefungen } from "../scripts/plan_pruefen.mjs";

const PLAN = "projects/bankraub/shots.json", SCHLOSS = [0.34, 1.66, 0.24], BART = 0.15;
/** Bühne mit geänderter Einstellung 27, bevor sie gebaut wird */
const tuer = async (aendern = () => {}) => { const X = await buehneVon(PLAN), s = X.M.plan.shots[26], T = X.M.T; aendern(s, s.requisiten[0], s.cast.find((c) => c.who === "filialleiter")); return { X, H: { id: 27, a: T.frame("dreht") + 7, b: T.frame("nichts") - 1, wer: "filialleiter", hand: "rechts", mit: "schluesselbund.bart", an: SCHLOSS } }; };
const richtig = (s, ding, c) => { ding.hand = "filialleiter.rechts"; ding.dreh = [0, 0, -90]; /* das Ding dreht mit dem Finger: zusammen zeigt der Bart nach +x */ for (const o of c.on) if (o.haltung.rechts?.an) Object.assign(o.haltung.rechts, { an: [SCHLOSS[0] - BART, SCHLOSS[1], SCHLOSS[2]], finger: 0 }); };

test("der Schlüssel in der falschen Hand fällt auf, auch wenn die leere Hand das Schloss trifft", async () => {
  const { X, H } = await tuer(), l = handlungPruefen(X, H);
  assert.ok(l.some((x) => /schluesselbund ist in filialleiter\.links, die Handlung macht aber filialleiter\.rechts/.test(x)), l.join("\n"));
  assert.deepEqual(handlungPruefen(X, { ...H, mit: undefined, weit: 0.06 }), [], "die Hand allein ist am Ziel: genau deshalb hat die alte Prüfung nichts gemerkt");
});
test("auch ohne Angabe im Plan meldet die Prüfung genau diesen Griff als Fehler", async () => {
  const { X } = await tuer(), e = luecken(X); assert.equal(e.fehler.length, 1, e.fehler.join("\n")); assert.match(e.fehler[0], /Einstellung 27, filialleiter rechts: leere Hand.*schluesselbund.*@dreht, @nochmal/);
});
test("richtige Hand, aber der Bart ist nicht am Schloss: immer noch falsch", async () => {
  const { X, H } = await tuer((s, d) => { d.hand = "filialleiter.rechts"; }), l = handlungPruefen(X, H); assert.equal(l.length, 1, l.join("\n")); assert.match(l[0], /schluesselbund\.bart trifft das Ziel nicht/);
});
test("richtige Hand, Bart am Schloss: bestanden. Falsche Richtung, falsche Figur und falscher Zustand fallen einzeln auf", async () => {
  const { X, H } = await tuer(richtig); assert.deepEqual(handlungPruefen(X, { ...H, richtung: [1, 0, 0] }), []); assert.deepEqual(luecken(X).fehler, []);
  assert.match(handlungPruefen(X, { ...H, richtung: [-1, 0, 0] }).join(), /zeigt falsch/); assert.match(handlungPruefen(X, { ...H, wer: "wachtmeister" }).join(), /macht aber wachtmeister\.rechts/);
  assert.match(handlungPruefen(X, { ...H, nachher: { "schluesselbund.gedreht": 1 } }).join(), /nachher ist schluesselbund\.gedreht 0\.00 statt 1/); assert.match(handlungPruefen(X, { ...H, mit: "schluesselbund.griff" }).join(), /gibt es in der Einstellung nicht/);
});
test("Stillstand: der bekannte Fehler wird gefunden, geplante Ruhe entschuldigt genau ihn", async () => {
  const X = await buehneVon(PLAN), e = stillstand(X, 36, 38); assert.equal(e.fehler.length, 1, e.fehler.join("\n")); assert.match(e.fehler[0], /Einstellung 37: Bild 248\d bis 2495/);
  X.M.T.RUHE.push({ id: 37, a: 2480, b: 2495, grund: "Test" }); assert.deepEqual(stillstand(X, 36, 38).fehler, []);
});
test("ein Fehler in der Szene wird gemeldet und nicht verschluckt", async () => {
  const X = await buehneVon(PLAN), w = X.stand(0).w, alt = w.update; w.update = function (id, f, ...r) { if (f === 40) throw new Error("Lampe fehlt"); return alt.call(this, id, f, ...r); };
  assert.match(stillstand(X, 1, 1).fehler.join(), /Einstellung 1: Lampe fehlt \(Bild 40\)/); const p = await pruefungen([["Hände", () => { throw new Error("kaputt"); }], ["Bahn", () => ({ fehler: [] })]]); assert.deepEqual(p.fehler, ["Hände: Prüfung abgebrochen (kaputt)"]);
});
test("Peigneur: verformtes Wasser ist kein Stillstand", async () => {
  const X = await buehneVon("projects/peigneur/shots.json"); // stand nach der alten Prüfung 95 Bilder still, im Film bewegt es sich durchgehend
  assert.deepEqual(stillstand(X, 21, 21), { fehler: [], hinweise: [], laeufe: [] });
});
