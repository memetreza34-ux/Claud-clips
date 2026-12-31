// Regieplan (docs/REGIE.md): Ereignisse, Einstellungen, Kamera, Blenden, Untertitel. Alles erfundene Zeiten, geprüft an den echten Funktionen.
import test from "node:test";
import assert from "node:assert/strict";
import { laden } from "../scripts/ts_bundle.mjs";

const M = await laden(`export { regie } from "./src/lib/regie.ts"; export { fahrt } from "./src/lib/kamera.ts"; export * from "./src/lib/schnitt.ts"; export { spannen } from "./src/lib/untertitel.ts";
  export { kasten, lage, befund, RAENDER } from "./src/lib/bildfeld.ts"; export * as THREE from "three";`);
const { regie, fahrt, fenster, deckkraft, laeufe, aktuell, spannen } = M;

/** Zeilen: [Beginn, Text, Pause danach], ein Wort dauert 0.3 s; "wort?" = unsichere Zeit */
const stimme = (...z) => {
  const lines = [], words = [];
  z.forEach(([start, text, gruppe], id) => {
    const w = text.split(" ").map((x, i) => ({ w: x.replace("?", ""), s: +(start + i * 0.4).toFixed(3), e: +(start + i * 0.4 + 0.3).toFixed(3), ...(x.endsWith("?") ? { unsicher: { von: start, bis: start + 1, grund: "nicht gehört" } } : {}) }));
    words.push(...w); lines.push({ id, text: w.map((x) => x.w).join(" "), start, end: w.at(-1).e, ...(gruppe === undefined ? {} : { gruppe }) });
  });
  return [lines, words];
};
const plan = (o) => ({ fassung: 2, ...o, shots: o.shots.map((s) => ({ place: "hof", zweck: "Test", ...s })) });
const ab = (T) => T.SHOTS.map((s) => [s.a, s.b]);
const lueckenlos = (T) => { assert.equal(T.SHOTS[0].a, 0); T.SHOTS.forEach((s, i) => { assert.ok(s.b > s.a); assert.equal(s.b, T.SHOTS[i + 1]?.a ?? T.TOTAL); }); };

// ---------- Parkplatz ----------
const PARK = stimme([0, "Er sucht seinen Schlüssel."], [2, "Dann kracht es."]);
const park = plan({
  zustaende: { auto: "heil" }, ende: { nach: "schaut", plus: 45 },
  ereignisse: {
    schatten: { ab: { zeile: 1, plus: -24 }, bis: "treffer" },
    treffer: { ab: { zeile: 1, wort: "kracht" }, treffer: true, setzt: { auto: "eingedrückt" }, ton: { sfx: "metal" } },
    schaut: { ab: { zeile: 1, ende: true, plus: 20 }, dauer: 12 },
  },
  shots: [{}, { ab: "schatten" }, { ab: "treffer", zustand: { auto: "eingedrückt" } }, { ab: { nach: "treffer", plus: 30 }, zustand: { auto: "eingedrückt" } }],
});
test("Parkplatz: Schnitt mitten im Satz genau auf dem Treffer, stilles Ende geplant", () => {
  const T = regie(...PARK, park);
  // „kracht“ beginnt bei 2.4 s = Bild 72; Satzende 3.1 s = 93, schaut 113-125, Ende 170
  assert.deepEqual(ab(T), [[0, 36], [36, 72], [72, 102], [102, 170]]); lueckenlos(T);
  assert.equal(T.TOTAL, 170); assert.deepEqual(T.ereignis("schatten"), { a: 36, b: 72 }); assert.deepEqual(T.TOENE, [{ ereignis: "treffer", bild: 72, sfx: "metal" }]);
  assert.deepEqual([71, 72, 73].map((f) => T.zustand("auto", f)), ["heil", "eingedrückt", "eingedrückt"]);
  assert.deepEqual([35, 36, 54, 72, 90].map((f) => T.lauf("schatten", f)), [0, 0, 0.5, 1, 1]);
  assert.deepEqual([71, 72].map((f) => T.lauf("treffer", f)), [0, 1]); assert.deepEqual(T.hinweise, []);
});
test("Reihenfolge der Abfragen ändert nichts", () => {
  const T = regie(...PARK, park), alle = [...Array(170).keys()], wert = (f) => [T.zustand("auto", f), T.lauf("schatten", f), T.lauf("schaut", f)];
  const vor = alle.map(wert), rueck = [...alle].reverse().map(wert).reverse(), gemischt = []; alle.map((f) => (f * 67) % 170).forEach((f) => { gemischt[f] = wert(f); });
  assert.deepEqual(rueck, vor); assert.deepEqual(gemischt, vor);
});
test("kaputtes Auto wird nicht heimlich heil", () => {
  const p = structuredClone(park); p.shots[3].zustand.auto = "heil"; p.ereignisse.repariert = { ab: { nach: "schaut" }, setzt: { auto: "heil" } };
  const h = regie(...PARK, p).hinweise.join("\n"); assert.match(h, /Einstellung 4: auto soll „heil“ sein, ist nach dem Plan aber „eingedrückt“/); assert.match(h, /auto wird wieder „heil“\. Warum/);
  p.ereignisse.repariert.grund = "neuer Tag"; assert.doesNotMatch(regie(...PARK, p).hinweise.join("\n"), /Warum/);
});

// ---------- Ratte: vier Bilder in einem Satz ----------
test("Ratte: mehrere Perspektiven in einem Satz, verzögerter Blick", () => {
  const T = regie(...stimme([0, "Er zieht und zieht aber sie rutscht ihm durch"]), plan({ ende: { nach: "blick", plus: 20 }, ereignisse: {
    zug: { ab: { zeile: 0, wort: "zieht", nr: 1 }, bis: "rutsch" }, widerstand: { ab: { zeile: 0, wort: "zieht", nr: 2 } }, rutsch: { ab: { zeile: 0, wort: "rutscht" }, dauer: 8 }, blick: { ab: { nach: "rutsch", plus: 40 }, dauer: 10 } },
  shots: [{}, { ab: "zug" }, { ab: "widerstand" }, { ab: "rutsch" }, { ab: "blick" }] }));
  assert.deepEqual(ab(T), [[0, 12], [12, 36], [36, 72], [72, 120], [120, 150]]); lueckenlos(T);
  assert.equal(T.beat(2, "zieht"), 12); assert.equal(T.beat(3, "zieht"), 36); assert.throws(() => T.beat(4, "zieht"), /steht nicht in Einstellung 4/);
});

// ---------- Bezüge ----------
const ZWEI = stimme([0, "Sie kommt an.", 0], [1.5, "Sie geht.", 0], [4, "Und sie bleibt sie selbst.", 1]);
const mit = (ereignisse, rest = {}) => regie(...ZWEI, plan({ szenen: { a: { zeilen: [0, 1] }, b: { zeilen: [2, 2] } }, ereignisse, shots: [{}], ...rest }));
test("gleiches Wort: gezählt wird nur in Zeile oder Szene, mehrdeutig ist ein Fehler", () => {
  assert.equal(mit({ x: { ab: { zeile: 1, wort: "sie" } } }).ereignis("x").a, 45);
  assert.equal(mit({ x: { ab: { szene: "b", wort: "sie", nr: 2 } } }).ereignis("x").a, Math.round((4 + 3 * 0.4) * 30));
  assert.throws(() => mit({ x: { ab: { szene: "a", wort: "sie" } } }), /steht 2-mal in Szene a, bitte nr angeben/);
  assert.throws(() => mit({ x: { ab: { zeile: 0, wort: "sie", nr: 2 } } }), /Nr\. 2 gibt es nicht/);
  const T = mit({}); assert.throws(() => T.beat(1, "sie"), /4-mal in Einstellung 1/); assert.equal(T.beat(1, "sie", 1), 45);
});
test("fehlende, falsche und kreisende Bezüge werden alle genannt", () => {
  assert.throws(() => mit({ x: { ab: { zeile: 0, wort: "geht" } }, y: { ab: "nirgends" }, z: { ab: { zeile: 9 } }, l: { ab: { nach: "m" } }, m: { ab: { nach: "l" } }, n: { ab: { zeile: 0, pause: 1 } } }), (e) => {
    for (const re of [/„geht“ steht nicht in Zeile 0/, /„nirgends“ gibt es nicht/, /Zeile 9 gibt es nicht/, /Kreis: l -> m -> l/, /genau ein Bezug/]) assert.match(e.message, re); return true; });
  assert.throws(() => mit({ x: { ab: "x" } }), /Kreis: x -> x/);
  assert.throws(() => mit({ x: { ab: { zeile: 0 }, dauer: 5, bis: { zeile: 1 } } }), /nicht beides/);
  assert.throws(() => mit({ x: { ab: { zeile: 1 }, bis: { zeile: 0 } } }), /endet \(Bild 0\) vor/);
  assert.throws(() => mit({}, { shots: [{ kamra: [] }] }), /„kamra“ gibt es nicht/); assert.throws(() => mit({}, { shots: [{ punch: ["Sie"] }] }), /jetzt: kamera: zoom/);
});
test("Gruppe und Pause: über Zeilen angesprochen, unabhängig von Einstellungen", () => {
  const T = mit({ g: { ab: { gruppe: 1 }, bis: { gruppe: 0, ende: true } }, p: { ab: { pause: 1 }, bis: { pause: 1, ende: true } } }, { shots: [{ lines: [0, 1] }, { ab: { pause: 1 } }, { ab: { gruppe: 2 } }] });
  assert.deepEqual(T.ereignis("g"), { a: 0, b: 66 }); assert.deepEqual(T.ereignis("p"), { a: 66, b: 120 }); assert.deepEqual(ab(T), [[0, 66], [66, 120], [120, 187]]); assert.deepEqual(T.SHOTS.map((s) => s.lines), [[0, 1], [], [2]]);
  assert.throws(() => mit({ x: { ab: { pause: 2 } } }), /nach der letzten Zeile gibt es keine Pause/);
  assert.throws(() => regie(...PARK, plan({ ereignisse: { x: { ab: { gruppe: 0 } } }, shots: [{}] })), /kennt keine Sprechgruppen/);
});
test("unsichere Zeit: Hinweis bei Beiwerk, Fehler bei Schnitt, Treffer und Ton, Ersatz hilft", () => {
  const S = stimme([0, "Es knallt? laut."]), k = { zeile: 0, wort: "knallt" }, los = (e, shots = [{}]) => regie(...S, plan({ ereignisse: { x: e }, shots }));
  assert.match(los({ ab: k }).hinweise.join(), /keine sichere Zeit/);
  for (const e of [{ ab: k, treffer: true }, { ab: k, ton: { sfx: "boom" } }]) assert.throws(() => los(e), /mit „ersatz“ eine geprüfte Stelle/);
  assert.throws(() => los({ ab: k }, [{}, { ab: "x" }]), /ersatz/); assert.throws(() => los({ ab: k }, [{}, { ab: { nach: "x", plus: 3 } }]), /ersatz/);
  const T = los({ ab: { ...k, ersatz: { zeile: 0, wort: "laut", plus: -3 } }, treffer: true }, [{}, { ab: "x" }]); assert.equal(T.SHOTS[1].a, 21);
  assert.throws(() => los({ ab: { ...k, ersatz: k }, treffer: true }), /keine sichere Zeit/);
});
// Gegenproben von ChatGPT zu e782619: Beginn und Ende eines Ereignisses haben je eine eigene Unsicherheit
const KN = stimme([0, "Es knallt? laut."]), wo = (wort, o) => ({ zeile: 0, wort, ...o }), knall = (ereignisse, shots = [{}], o = {}) => regie(...KN, plan({ ereignisse, shots, ...o }));
test("nach liest die Unsicherheit des Endes: unsicheres Ende sperrt den Schnitt, unsicherer Beginn nicht", () => {
  const E = { x: { ab: wo("Es"), bis: wo("knallt") } }, B = { x: { ab: wo("knallt"), bis: wo("laut") } };
  assert.throws(() => knall(E, [{}, { ab: { nach: "x" } }]), /Einstellung 2: Wort „knallt“.*ersatz/); assert.throws(() => knall(E, [{}, { ab: { nach: "x", plus: 5 } }]), /ersatz/);
  assert.equal(knall(E, [{}, { ab: { nach: "x", ersatz: wo("laut") } }]).SHOTS[1].a, 24);
  assert.equal(knall({ x: { ab: wo("Es"), bis: wo("knallt", { ersatz: wo("laut", { plus: -2 }) }) } }, [{}, { ab: { nach: "x" } }]).SHOTS[1].a, 22);
  const T = knall(B, [{}, { ab: { nach: "x" } }]); assert.equal(T.SHOTS[1].a, 24); assert.match(T.hinweise.join("\n"), /Ereignis x: Wort „knallt“/);
  assert.deepEqual(T.EREIGNISSE.map((e) => [!!e.unsicher, !!e.unsicherEnde]), [[true, false]]); assert.deepEqual(knall(E).EREIGNISSE.map((e) => [!!e.unsicher, !!e.unsicherEnde]), [[false, true]]);
  assert.throws(() => knall(B, [{}, { ab: "x" }]), /ersatz/); assert.equal(knall({ x: { ab: wo("Es", { plus: 3 }), bis: wo("knallt") } }, [{}, { ab: "x" }]).SHOTS[1].a, 3);
  // sicheres Ende: ein vorsorglicher Ersatz bleibt unbenutzt; Filmende ist genauso kritisch wie ein Schnitt
  assert.equal(knall(B, [{}, { ab: { nach: "x", ersatz: { bild: 5 } } }]).SHOTS[1].a, 24);
  assert.throws(() => knall(E, [{}], { ende: { nach: "x", plus: 60 } }), /ende: Wort „knallt“/); assert.equal(knall(B, [{}], { ende: { nach: "x", plus: 60 } }).TOTAL, 84);
});
test("feste Dauer und Ketten geben die Unsicherheit weiter, Ton und Treffer hängen nur am Beginn", () => {
  for (const x of [{ ab: wo("knallt"), dauer: 6 }, { ab: wo("knallt") }]) assert.throws(() => knall({ x }, [{}, { ab: { nach: "x" } }]), /ersatz/);
  assert.equal(knall({ x: { ab: wo("knallt", { ersatz: wo("laut", { plus: -9 }) }), dauer: 6 } }, [{}, { ab: { nach: "x" } }]).SHOTS[1].a, 21);
  const E = { x: { ab: wo("Es"), bis: wo("knallt") } }, B = { x: { ab: wo("knallt"), bis: wo("laut") } }, y = { ab: { nach: "x", plus: 2 }, dauer: 4 };
  assert.throws(() => knall({ ...E, y }, [{}, { ab: { nach: "y" } }]), /ersatz/); assert.equal(knall({ ...B, y }, [{}, { ab: { nach: "y" } }]).SHOTS[1].a, 30);
  assert.equal(knall({ ...B, y: { ab: "x", bis: { nach: "x" } } }, [{}, { ab: { nach: "y" } }]).SHOTS[1].a, 24); assert.throws(() => knall({ ...B, y: { ab: wo("Es"), bis: "x" } }, [{}, { ab: { nach: "y" } }]), /ersatz/);
  for (const k of [{ treffer: true }, { ton: { sfx: "boom" } }]) {
    assert.doesNotThrow(() => knall({ x: { ...E.x, ...k } })); assert.throws(() => knall({ x: { ...B.x, ...k } }), /ersatz/);
    assert.throws(() => knall({ ...E, y: { ...y, ...k } }), /Ereignis y: .*ersatz/); assert.doesNotThrow(() => knall({ ...B, y: { ...y, ...k } }));
  }
});
test("Zeilenende und Pause sind so unsicher wie das letzte Wort, außer am Ende der Aufnahme einer Gruppe", () => {
  const los = (S, ab) => regie(...S, plan({ shots: [{}, { ab }] })), innen = stimme([0, "Es knallt?", 1], [2, "Dann Ruhe.", 1]), rand = stimme([0, "Es knallt?", 1], [2, "Dann Ruhe.", 2]);
  for (const k of [{ zeile: 0, ende: true }, { pause: 0 }]) { assert.throws(() => los(innen, k), /Ende von Zeile 0.*ersatz/); assert.equal(los(innen, { ...k, ersatz: { bild: 20 } }).SHOTS[1].a, 20); assert.equal(los(rand, k).SHOTS[1].a, 21); }
  assert.equal(los(innen, { pause: 0, ende: true }).SHOTS[1].a, 60); assert.equal(los(rand, { gruppe: 0, ende: true }).SHOTS[1].a, 21);
  // zwischen den Zeilen war keine Pause messbar: dann ist auch das Ende davor nicht belegt
  const ohne = stimme([0, "Es knallt", 1], [2, "Dann Ruhe.", 1]); ohne[0][1].unsicher = { grund: "ohne Pause", von: 0.5, bis: 2.1 }; assert.throws(() => los(ohne, { zeile: 0, ende: true }), /ohne Pause/);
});
test("Verbraucher im Clip: wortZeit kritisch und Kamerastoß", () => {
  const T = knall({ x: { ab: wo("knallt"), bis: wo("laut") } }); assert.throws(() => T.wortZeit(1, 1, "@x", undefined, true), /keine sichere Zeit/); assert.equal(T.wortZeit(1, 1, "@x.ende", undefined, true), 24); assert.equal(T.wortZeit(1, 1, "@x"), 12);
  const u = { a: 0, b: 60, zeit: T.frame }, von = { von: { pos: [0, 1, 5], look: [0, 1, 0], fov: 40 } };
  assert.throws(() => fahrt([von, { stoss: 1, ab: "x" }], u), /keine sichere Zeit/); assert.doesNotThrow(() => fahrt([von, { stoss: 1, ab: { nach: "x" } }], u)); assert.doesNotThrow(() => fahrt([von, { vor: 0.3, ab: "x" }], u));
});
test("leere, vertauschte und zu späte Einstellungen, Ende vor der Sprache", () => {
  const s = (...shots) => () => mit({}, { shots });
  assert.throws(s({}, { ab: { zeile: 1 } }, { ab: { zeile: 1 } }), /beginnt bei Bild 45, Einstellung 2 aber erst bei 45/); assert.throws(s({}, { ab: { zeile: 2 } }, { ab: { zeile: 1 } }), /Reihenfolge/);
  assert.throws(s({}, { ab: { zeile: 2, ende: true, plus: 60 } }), /der Film endet/); assert.throws(() => mit({}, { ende: { zeile: 2 } }), /vor dem Ende der Sprache/); assert.throws(s({}, {}), /Beginn fehlt/);
});
test("Vorlauf verschiebt Sprache, Wörter, Ereignisse und Ende gemeinsam", () => {
  const o = { shots: [{}, { ab: { zeile: 1 } }] }, A = mit({ x: { ab: { zeile: 1, wort: "geht" } } }, o), B = mit({ x: { ab: { zeile: 1, wort: "geht" } } }, { ...o, vorlauf: 15 });
  assert.equal(B.SHOTS[1].a - A.SHOTS[1].a, 15); assert.equal(B.ereignis("x").a - A.ereignis("x").a, 15); assert.equal(B.TOTAL - A.TOTAL, 15); assert.equal(Math.round(B.words[0].s * 30), 15); assert.throws(() => mit({}, { vorlauf: 1.5 }), /ganze Zahl/);
});
test("ein Bild über mehrere Sätze, falsche Aufnahme, alter Plan", () => {
  assert.deepEqual(ab(mit({})), [[0, 187]]);
  assert.throws(() => regie(ZWEI[0], ZWEI[1].slice(1), plan({ shots: [{}] })), /words\.json passt nicht/); assert.throws(() => regie(...ZWEI, { shots: [{ lines: [0], place: "x" }] }), /makeTiming/);
});
test("weiter: gleiche Bühne, gleiches Licht, nur am selben Ort", () => {
  const T = mit({}, { shots: [{ light: "night" }, { ab: { zeile: 1 }, weiter: true }, { ab: { zeile: 2 } }] }); assert.deepEqual(T.QUELLE, [1, 1, 3]); assert.deepEqual(T.LICHT, ["night", "night", "warm"]);
  assert.throws(() => mit({}, { shots: [{}, { ab: { zeile: 1 }, place: "feld", weiter: true }] }), /selben Ort/); assert.throws(() => mit({}, { shots: [{}, { ab: { zeile: 1 }, weiter: true, cast: [] }] }), /cast kommt mit weiter/);
});
test("Punkte: Weg zwischen Ereignissen", () => {
  const p = { auto: { weg: [{ ab: { bild: 10 }, pos: [0, 0, 0] }, { ab: { bild: 20 }, pos: [2, 0, 4] }], groesse: [1, 1, 1] } }, T = mit({}, { punkte: p });
  assert.deepEqual([5, 10, 15, 20, 90].map((f) => T.ortVon("auto", f)), [[0, 0, 0], [0, 0, 0], [1, 0, 2], [2, 0, 4], [2, 0, 4]]);
  p.auto.weg.reverse(); assert.throws(() => mit({}, { punkte: p }), /liegt nicht nach/);
});
test("Achse, Deko ohne Zweck und sehr kurze Bilder sind Hinweise, mit bewusst still", () => {
  const p = (bewusst) => mit({}, { shots: [{ blick: { sie: "links" } }, { ab: { bild: 40 }, blick: { sie: "rechts" }, zweck: undefined, bewusst }, { ab: { bild: 44 } }] }).hinweise.join("\n");
  for (const re of [/blick von sie springt/, /Einstellung 2: nur 4 Bilder/, /Einstellung 2: kein Ereignis und kein zweck/]) assert.match(p(), re); assert.doesNotMatch(p(["achse", "kurz"]), /springt|nur 4 Bilder/);
});

// ---------- Blenden ----------
test("Standard ist harter Schnitt; geplante Blende deckt lückenlos", () => {
  const T = mit({}, { shots: [{}, { ab: { zeile: 1 }, uebergang: { blende: 12 } }, { ab: { zeile: 2 }, place: "feld" }] }), w = fenster(T.SHOTS, (id) => T.BLENDEN[id] ?? 0);
  assert.deepEqual(T.BLENDEN, { 2: 12 }); assert.deepEqual(w.map((x) => x.von), [0, 45 - 22, 120]);
  assert.deepEqual([32, 33, 44, 45].map((f) => +deckkraft(w[1], f).toFixed(3)), [0, 0.077, 0.923, 1]); assert.deepEqual([119, 120].map((f) => deckkraft(w[2], f)), [0, 1]);
  for (let f = 0; f < T.TOTAL; f++) { const da = w.filter((x) => f >= x.von && f < x.b && deckkraft(x, f) > 0); assert.ok(da.some((x) => deckkraft(x, f) === 1), `Lücke ${f}`); assert.equal(da.length, f >= 33 && f < 45 ? 2 : 1, `Bild ${f}`); }
  assert.deepEqual(laeufe(w, (id) => T.SHOTS[id - 1] && ["hof", "hof", "feld"][id - 1]).map((l) => l.map((x) => x.id)), [[1], [2], [3]]);
});
test("unmögliche Blenden sind Fehler, Blende mit Lichtwechsel ist erlaubt (Q-06 behoben)", () => {
  const p = (n, o = {}) => () => mit({}, { shots: [{}, { ab: { bild: 10 } }, { ab: { bild: 20 }, uebergang: { blende: n }, ...o }] });
  assert.throws(p(11), /drei Bilder lägen übereinander/); assert.doesNotThrow(p(10)); assert.throws(p(0), /1 bis 60/); assert.throws(() => mit({}, { shots: [{ uebergang: { blende: 8 } }] }), /vor dem ersten Bild/);
  assert.doesNotMatch(p(5, { light: "night" })().hinweise.join(), /Q-06|Blende/);
});
test("Schnitte im selben Ort teilen eine Bühne, das Bild wechselt genau auf dem Schnitt", () => {
  const l = laeufe(fenster([{ id: 1, a: 0, b: 40 }, { id: 2, a: 40, b: 55 }, { id: 3, a: 55, b: 90 }], () => 0), (id) => (id < 3 ? "hof" : "feld"));
  assert.deepEqual(l.map((x) => x.map((y) => y.id)), [[1, 2], [3]]); assert.deepEqual([0, 39, 40, 54].map((f) => aktuell(l[0], f).id), [1, 1, 2, 2]);
});
test("Untertitel bleibt in einer Pause nicht stehen; alte Clips unverändert", () => {
  const [, w] = ZWEI, bis = (h) => spannen(w, "short", h).filter((x) => x.w === "geht.")[0].b / 30;
  assert.equal(bis(undefined), 4); assert.ok(Math.abs(bis(0.4) - 2.6) < 1e-9); assert.deepEqual(spannen([], "long"), []);
});

// ---------- Kamera ----------
const U = { a: 100, b: 200, zeit: (k) => k.bild, punkt: (n, f) => { if (n !== "auto") throw new Error(`Punkt ${n} fehlt`); return [f / 100, 0, 0]; } };
const VON = { pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }, K = (...s) => fahrt([{ von: VON }, ...s], U), rund = (v) => v.map((x) => +x.toFixed(3) + 0);
test("ohne Schritte steht die Kamera genau im Plan", () => { const k = K(); for (let f = 100; f < 200; f++) assert.deepEqual(k.cam(f), { ...VON, roll: 0, whip: false }); });
test("jede Fahrt geht in die benannte Richtung und kommt an", () => {
  const e = (s) => K({ dauer: 20, ...s }).stand(150);
  assert.deepEqual(rund(e({ vor: 2 }).pos), [0, 1, 3]); assert.deepEqual(rund(e({ vor: -1 }).pos), [0, 1, 6]); assert.deepEqual([rund(e({ seit: 1 }).pos), rund(e({ seit: 1 }).look)], [[1, 1, 5], [1, 1, 0]]);
  assert.deepEqual(rund(e({ hoch: 1 }).look), [0, 2, 0]); assert.deepEqual(rund(e({ schwenk: 90 }).look), [5, 1, 5]); assert.ok(e({ neigen: 20 }).look[1] > 1); assert.deepEqual(rund(e({ kreis: 90 }).pos), [5, 1, 0]); assert.ok(e({ heben: 30 }).pos[1] > 3);
  assert.equal(+e({ zoom: 20 }).fov.toFixed(6), 20); assert.deepEqual(rund(e({ schaerfe: [1, 1, 1] }).focus), [1, 1, 1]); assert.deepEqual(rund(e({ zu: { pos: [3, 1, 3], look: [1, 1, 0], fov: 30 } }).pos), [3, 1, 3]);
  assert.ok(Math.abs(K({ rolle: 5, dauer: 9 }).cam(150).roll - (5 * Math.PI) / 180) < 1e-9);
});
test("Bewegung genau in ihrem Zeitraum, ohne Sprung, in jeder Reihenfolge gleich", () => {
  const k = K({ ab: { bild: 120 }, dauer: 20, vor: 2, zoom: 60 }, { ab: { bild: 150 }, kreis: 40, kurve: "feder", dauer: 30 }), all = [...Array(100).keys()].map((i) => i + 100), v = all.map((f) => k.stand(f));
  assert.deepEqual(v[20], v[0]); assert.notDeepEqual(v[25], v[0]); assert.deepEqual(v[40], v[49]);
  for (let i = 1; i < 100; i++) assert.ok(Math.hypot(...v[i].pos.map((x, j) => x - v[i - 1].pos[j])) < 0.35, `Bild ${i}`);
  assert.deepEqual([...all].reverse().map((f) => k.stand(f)).reverse(), v); assert.equal(+(v[40].fov).toFixed(6), 60);
});
test("Dolly-Zoom hält die Größe, Impuls und Stoß klingen aus", () => {
  const breite = (s) => Math.hypot(...s.pos.map((x, i) => x - s.look[i])) * Math.tan((s.fov * Math.PI) / 360), g = 2 * Math.atan(Math.tan(Math.PI / 9) * (5 / 3)) * 180 / Math.PI, k = K({ vor: 2, zoom: g, dauer: 40 });
  assert.ok(Math.abs(breite(k.stand(140)) - breite(k.stand(100))) < 1e-9);
  const i = K({ vor: 0.5, kurve: "impuls", dauer: 10 }); assert.ok(i.stand(105).pos[2] < 4.6); assert.deepEqual(rund(i.stand(110).pos), [0, 1, 5]);
  const s = K({ stoss: 1, ab: { bild: 130 } }); assert.deepEqual(s.stand(129).pos, [0, 1, 5]); assert.notDeepEqual(s.stand(130).pos, [0, 1, 5]); assert.deepEqual(s.stand(137).pos, [0, 1, 5]);
});
test("folgen: Blick bleibt am Punkt, mit fährt die Kamera mit", () => {
  assert.deepEqual(K({ folgen: "auto" }).stand(180).look, [1.8, 0, 0]); assert.deepEqual(rund(K({ folgen: "auto", mit: true }).stand(180).pos), [0.8, 1, 5]); assert.throws(() => K({ folgen: "bus" }), /Punkt bus fehlt/);
});
test("ungültige Kameras halten an und sagen warum", () => {
  const f = [[{ vor: 5 }, /erreicht auf Bild 1\d\d ihren Blickpunkt/], [{ vor: 8 }, /Blickpunkt/], [{ vor: 9, dauer: 2, kurve: "linear" }, /durch ihren Blickpunkt/], [{ heben: 90 }, /senkrecht/], [{ zoom: 2 }, /außerhalb/], [{ vor: NaN }, /keine Zahl/], [{ vor: 1, ab: { bild: 200 } }, /beginnt bei Bild 200/], [{ vor: 1, ab: { bild: 99 } }, /beginnt bei Bild 99/],
    [{ von: VON }, /neue Einstellung/], [{ dauer: 5 }, /tut nichts/], [{ vor: 1, kurve: "schnell" }, /Kurve/], [{ fahren: 1 }, /„fahren“ gibt es nicht/], [{ zu: { pos: [0, 1], look: [0, 0, 0], fov: 30 } }, /braucht pos/], [{ zu: "weit" }, /Winkelnamen/]];
  for (const [s, re] of f) assert.throws(() => K(s), re, JSON.stringify(s)); assert.throws(() => fahrt([{ vor: 1 }], U), /womit beginnt/);
  const h = []; fahrt([{ von: VON }, { vor: 1, ab: { bild: 190 }, dauer: 30 }], U, "K", (x) => h.push(x)); assert.match(h.join(), /vom Schnitt bei Bild 200 abgebrochen/);
});
test("Projektion in 9:16 und 16:9: im Bild, angeschnitten, unter Text, hinter der Kamera", () => {
  for (const [aspect, R] of [[9 / 16, M.RAENDER.short], [16 / 9, M.RAENDER.long]]) {
    const c = new M.THREE.PerspectiveCamera(40, aspect, 0.12, 100); c.position.set(0, 1, 5); c.lookAt(0, 1, 0); c.updateMatrixWorld(); c.updateProjectionMatrix();
    const b = (p, g) => M.befund(M.kasten(c, p, g), R), l = M.lage(c, [0, 1, 0]); assert.ok(Math.abs(l.x - 0.5) < 1e-9 && Math.abs(l.y - 0.5) < 1e-9 && Math.abs(l.tiefe - 5) < 1e-9);
    assert.equal(b([0, 1, 0]), ""); assert.equal(b([0, 1, 6]), "hinter der Kamera"); assert.equal(b([9, 1, 0]), "nicht im Bild"); assert.equal(b([0, 1, 0], [12, 1, 1]), "angeschnitten");
    const t = (R.text[0] + R.text[1]) / 2; assert.equal(b([0, 1 + 5 * Math.tan(Math.PI / 9) * (1 - 2 * t), 0]), "unter dem Untertitel");
  }
});

test("klang im Plan und raum, trifft, dauer am Ton gehen durch, Tippfehler nicht", () => {
  const S = stimme([0, "Es knallt laut."]), los = (ton) => regie(...S, plan({ klang: { tempo: 100 }, ereignisse: { x: { ab: { zeile: 0, wort: "knallt" }, ton } }, shots: [{}] }));
  assert.deepEqual(los({ sfx: "platsch", raum: "aussen", trifft: "anfang", dauer: 2 }).TOENE.map(({ bild, ...t }) => t), [{ ereignis: "x", sfx: "platsch", raum: "aussen", trifft: "anfang", dauer: 2 }]);
  assert.throws(() => los({ sfx: "platsch", hall: 1 }), /hall/);
});

test("schreibweise: gesprochenes Wort geht durch, unbekanntes wird gemeldet", () => {
  const S = stimme([0, "Es knallt laut."]), los = (k) => regie(...S, plan({ schreibweise: k, shots: [{}] }));
  assert.deepEqual(los({ laut: "LAUT" }).SCHREIBWEISE, { laut: "LAUT" }); assert.throws(() => los({ leise: "x" }), /„leise“ wird nicht gesprochen/);
});

// ---------- gewollte Ruhe und wichtige Griffe ----------
test("Ruhe und Handlungen: Zeiten kommen aus dem Plan, Unsinn wird abgelehnt", () => {
  const bau = (o) => regie(...PARK, plan({ ereignisse: { still: { ab: { zeile: 1 } } }, shots: [{}, { ab: { zeile: 1 }, ...o }] })), H = { wer: "a", hand: "rechts", ab: "still", dauer: 5, an: [0, 1, 0] };
  const T = bau({ ruhe: [{ ab: "still", dauer: 14, grund: "man soll das Schild lesen" }], handlungen: [H] }), a = T.ereignis("still").a;
  assert.deepEqual(T.RUHE, [{ id: 2, a, b: a + 13, grund: "man soll das Schild lesen" }]); assert.deepEqual([T.HANDLUNGEN[0].id, T.HANDLUNGEN[0].a, T.HANDLUNGEN[0].b], [2, a, a + 4]); assert.deepEqual(bau({}).RUHE, []);
  for (const [o, was] of [[{ ruhe: [{ ab: "still", dauer: 14 }] }, /grund fehlt/], [{ ruhe: [{ ab: "still", dauer: 9999, grund: "viel zu lange Ruhe" }] }, /nicht ganz in der Einstellung/], [{ handlungen: [{ ...H, hand: "beide" }] }, /links/], [{ handlungen: [{ ...H, an: [1] }] }, /an ist ein Ding/], [{ handlungen: [{ ...H, womit: "x" }] }, /womit/]]) assert.throws(() => bau(o), was);
});
