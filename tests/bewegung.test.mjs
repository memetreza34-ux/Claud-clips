// Gehen, Tragen, Übergeben, Zeigen (Phase 12). Gerechnet am Pokal-Plan (reines JSON) mit der echten Bühne und Kamera. Ob es lebendig wirkt, sagt nur der Bogen.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buehneVon, zeichne } from "../scripts/bewegungsbogen.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
const X = await buehneVon("mikrotest/pokal/shots.json"), { M } = X, { THREE, plan } = M, d3 = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])), BILD = (s, p) => { const v = new THREE.Vector3(...p).project(s.cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const alle = Array.from({ length: X.ende }, (_, f) => f);
const G = await laden(`export * from "./src/lib/gang.ts"; export { checkPlan } from "./src/sets/clip.ts"; export { LIBRARY } from "./src/sets/index.ts"; export { KURVEN } from "./src/lib/kamera.ts"; export { fahrt } from "./src/lib/kamera.ts";`);
const pruef = (shot, zeit = {}) => G.checkPlan({ fassung: 2, look: "wal", shots: [{ place: "buehne", light: "day", ...shot }] }, { fassung: 2, beat: (_, n) => { if (!(n in zeit)) throw new Error("fehlt"); return zeit[n]; } }, G.LIBRARY).join("\n");

test("Die Pokal-Handlung ist reines JSON", () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL("../mikrotest/pokal/shots.json", import.meta.url), "utf8")), JSON.parse(JSON.stringify(plan)));
  for (const n of ["figur", "gang", "spiel"].map((x) => `../src/lib/${x}.ts`).concat("../src/sets/auftritt.ts", "../src/sets/place.ts")) assert.doesNotMatch(readFileSync(new URL(n, import.meta.url), "utf8"), /pokal/i, `${n} kennt den Pokal nicht`);
});
test("Standfuß bleibt im Raum stehen und liegt im bewegten Bild auf seinem Bodenpunkt (unter 1 Pixel)", () => {
  const vor = {}; let kamera = 0, alt = null;
  for (const f of alle) {
    const s = X.stand(f); if (alt) kamera = Math.max(kamera, s.auge.distanceTo(alt)); alt = s.auge;
    for (const { K, h } of s.figuren) K.fuesse.forEach((b, i) => {
      const k = K.wer + i; if (b.steht) { const p = BILD(s, b.bei), q = BILD(s, M.imRaum(K.pos, K.k, s.auge, [h.fuesse[i].x, 975 - h.fuesse[i].hoch], 0).toArray()); assert.ok(d3(p, q) < 1, `${k} Bild ${f}`); }
      if (b.steht && vor[k]?.steht) assert.ok(d3(b.bei, vor[k].bei) < 1e-9, `${k} rutscht auf Bild ${f}`);
      vor[k] = b; assert.ok(b.bei[1] >= 0.6 - 1e-9 && b.hoch >= 0);
    });
  }
  assert.ok(kamera > 0.02, "die Kamera bewegt sich dabei");
});
test("Kein Bein und kein Arm länger als er ist, greifende Hand liegt am Griff", () => {
  for (const f of alle) { const s = X.stand(f);
    for (const { K, h } of s.figuren) { const j = M.gelenke(h); for (const b of j.beine) assert.ok(b.zug <= 1, `Bein ${K.wer} ${f}: ${b.zug}`); for (const q of ["links", "rechts"]) assert.ok(j[q].zug <= 1, `Arm ${K.wer} ${q} ${f}: ${j[q].zug}`); }
    const hand = (wer, q, ziel) => { const { K, h } = s.figuren.find((x) => x.K.wer === wer), z = h[q]; assert.ok(d3(M.imRaum(K.pos, K.k, s.auge, z.zu, z.vor).toArray(), s.S.ort(ziel)) < 0.01, `${wer} ${ziel} Bild ${f}`); };
    if (f < 129) { hand("moderator", "rechts", "pokal.griff_r"); hand("moderator", "links", "pokal.fuss_l"); }
    if (f >= 124 && f <= 188) hand("gewinner", "links", "pokal.griff_l"); if (f >= 124 && f < 140) hand("gewinner", "rechts", "pokal.fuss_r"); if (f >= 149 && f <= 188) hand("gewinner", "rechts", "pokal.griff_r"); }
});
test("Gehen ohne Last: Glieder bleiben ganz, Standfuß liegt fest, das Standbein ist fast gestreckt statt geduckt", async () => {
  const Y = await buehneVon("mikrotest/gehen/shots.json"); let hoch = 0; const vor = [];
  for (let f = 0; f < Y.ende; f++) { const { K, h } = Y.stand(f).figuren[0], j = Y.M.gelenke(h); for (const x of [...j.beine, j.links, j.rechts]) assert.ok(x.zug <= 1, `Bild ${f}: ${x.zug}`);
    K.fuesse.forEach((b, i) => { if (b.steht && vor[i]?.steht) assert.ok(d3(b.bei, vor[i].bei) < 1e-9, `Bild ${f}`); vor[i] = b; }); if (f > 30 && f < 70) hoch += Math.max(...j.beine.map((b) => b.zug)) / 39; }
  assert.ok(hoch > 0.94, `im Mittel ${hoch}`);
});
test("Pokal: Lage und Drehung laufen ohne Sprung durch, immer höchstens ein Besitzer, nie im Boden oder im Pult", () => {
  const r = plan.shots[0].requisiten[0], T = (n) => M.T.beat(1, n), wer = alle.map((f) => M.R.besitzer(r, f, T)), wechsel = wer.filter((w, f) => f && w !== wer[f - 1]);
  assert.equal(wer[0], "moderator"); assert.deepEqual(wechsel, ["gewinner", null]);
  const pult = new THREE.Box3(new THREE.Vector3(0.65, 0.6, -1.9), new THREE.Vector3(1.25, 1.7, -1.5)); let v = null, dv = null;
  for (const f of alle) { const { lage } = X.stand(f).dinge[0], g = M.R.baueRequisit(r); g.position.set(...lage.bei); g.quaternion.copy(lage.q); g.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g, true);
    assert.ok(box.min.y > 0.6 - 0.012, `Boden, Bild ${f}: ${box.min.y}`); assert.ok(!box.intersectsBox(pult), `Pult, Bild ${f}`); // 1 cm Umrisslinie zählt nicht
    if (v) { const weg = lage.bei.map((x, i) => x - v.bei[i]); assert.ok(Math.hypot(...weg) < 0.07, `Sprung ${f}`); assert.ok((lage.q.angleTo(v.q) * 180) / Math.PI < 3, `Dreht ${f}`); if (dv) assert.ok(d3(weg, dv) < 0.02, `Ruck ${f}: ${d3(weg, dv)}`); dv = weg; } v = lage; }
});
test("Bilder in zufälliger Reihenfolge ergeben dasselbe wie der Reihe nach", async () => {
  const soll = alle.map((f) => zeichne(X, f)), Y = await buehneVon("mikrotest/pokal/shots.json"), misch = [...alle].sort((a, b) => ((a * 7919) % 271) - ((b * 7919) % 271));
  assert.notDeepEqual(misch, alle); for (const f of misch) assert.equal(zeichne(Y, f), soll[f], `Bild ${f}`);
});
test("Schritte passen zu Strecke, Bein und Last; der Körper geht nie rückwärts und steht am Ende", () => {
  const g = (x) => G.planeGang({ strecke: 2, bein: 0.687, schwer: 0, ab: 10, erst: 0, ...x }), leicht = g({}), schwer = g({ schwer: 0.8 }), kind = g({ bein: 0.45 });
  assert.ok(schwer.schritt < leicht.schritt && schwer.takt > leicht.takt); assert.ok(kind.schritt < leicht.schritt && kind.takt < leicht.takt); assert.ok(leicht.schritt < 0.687 * 0.85);
  assert.ok(new Set(leicht.tritte.map((t) => (t.auf - t.hebt).toFixed(3))).size > 2, "kein Schritt wie der andere");
  for (const x of [leicht, schwer, kind, g({ strecke: 0.3 }), g({ strecke: 6 }), g({ dauer: 70 })]) { let s = 0; for (let f = 0; f < x.ende + 5; f++) { const n = G.gangStand(x, f); assert.ok(n.s >= s - 1e-9 && n.s - s < 0.08, `${f}`); assert.ok(n.fuesse.some((q) => q.steht)); s = n.s; } assert.ok(Math.abs(s - x.strecke) < 1e-9); assert.deepEqual(G.gangStand(x, x.ende + 1).fuesse.map((q) => +q.s.toFixed(6)), [x.strecke, x.strecke]); }
  assert.ok(Math.abs(g({ dauer: 70 }).ende - 80) < 1e-6);
});
test("Gewicht: weicher Beginn, schwingt über, trägt dann ruhig; der Träger geht in die Knie", () => {
  assert.equal(G.nachgeben(0), 0); assert.ok(G.nachgeben(1) < 0.12); assert.ok(Math.max(...alle.map(G.nachgeben)) > 1.05); assert.ok(Math.abs(G.nachgeben(80) - 1) < 1e-4);
  const w = X.stand(0).w, r = plan.shots[0].requisiten, T = (n) => M.T.beat(1, n), l = (wer, f) => M.A.lastAuf(r, wer, f, T); assert.equal(l("moderator", 5), 0.8); assert.ok(Math.abs(l("moderator", 260)) < 1e-6); assert.equal(l("gewinner", 100), 0); assert.ok(l("gewinner", 150) > 0.7); assert.ok(Math.abs(l("gewinner", 268)) < 1e-3); assert.ok(w);
});
test("Zeigen: Finger liegt auf der Linie von der Schulter zum Ziel, Blick geht zur anderen Figur", () => {
  const s = X.stand(214), { K, h } = s.figuren[0], j = M.gelenke(h), P = X.pix([0.95, 1.74, -1.6]), a = X.pix(M.imRaum(K.pos, K.k, s.auge, j.rechts.a, 0).toArray()), b = X.pix(M.imRaum(K.pos, K.k, s.auge, j.rechts.h, 0).toArray()), w = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  assert.ok(Math.abs(w(a, P) - w(a, b)) < 0.02); assert.ok(X.stand(60).figuren[0].h.blick[0] < -0.5, "schaut den Gewinner links an");
});
test("Kaffeelache beginnt erst mit dem ersten echten Aufprall, klein, und wird nie kleiner", async () => {
  const A = await laden(`export * from "./mikrotest/ablauf.ts";`), gross = (f) => A.lache(f).reduce((s, x) => Math.max(s, x[2]), 0);
  assert.ok(A.AUFPRALL > A.KNACK); for (let f = 0; f < A.AUFPRALL; f++) assert.equal(A.lache(f).length, 0, `Bild ${f}`);
  assert.ok(gross(A.AUFPRALL) > 0 && gross(A.AUFPRALL) < 0.006); for (let f = A.AUFPRALL; f < A.AUFPRALL + 20; f++) assert.ok(gross(f + 1) >= gross(f) - 1e-9, `Bild ${f}`);
});
test("Stationen werden beim Laden mit derselben Uhr geprüft wie im Bild: Wörter setzen 2 Bilder früher ein, Ereignisse genau", () => {
  const p = (ab) => ({ cast: [{ who: "gewinner", at: "pult", haltung: {} }], requisiten: [{ was: "pokal", bei: [0, 0.6, -1.2], weg: [{ ab: "@a", traegt: "gewinner", dauer: 12 }, { ab, bei: [0, 0.6, -1] }] }] });
  assert.match(pruef(p("b"), { "@a": 10, b: 22 }), /bevor/); assert.match(pruef(p("b"), { "@a": 10, b: 23 }), /bevor/); assert.equal(pruef(p("b"), { "@a": 10, b: 24 }), ""); assert.equal(pruef(p("@b"), { "@a": 10, "@b": 22 }), "");
});
test("Ladeprüfung: geerbte Namen, falsche Typen und unmögliche Stationen fallen auf, gültige Pläne bleiben gültig", () => {
  const f = (at = "pult", on = [], x = {}) => ({ who: "gewinner", at, haltung: {}, on, ...x }), p = (x) => ({ cast: [f()], requisiten: [{ was: "pokal", bei: [0, 0.6, -1.2], ...x }] });
  assert.equal(pruef(p({})), ""); assert.equal(pruef(p({ weg: [{ ab: "@a", traegt: "gewinner" }, { ab: "@b", bei: [0, 0.6, -1] }] }), { "@a": 5, "@b": 40 }), "");
  for (const n of ["constructor", "toString", "__proto__"]) {
    assert.notEqual(pruef({ cast: [f(n)] }), "", `Marke ${n}`); assert.notEqual(pruef({ cast: [f("pult", [{ word: "@a", haltung: {}, kurve: n }])] }, { "@a": 1 }), "", `Kurve ${n}`); assert.notEqual(pruef({ cast: [{ who: n, at: "pult" }] }), "", `Person ${n}`); assert.notEqual(pruef({ place: n }), "", `Ort ${n}`); assert.notEqual(pruef(p({ was: n })), "", `Ding ${n}`);
    assert.throws(() => G.fahrt([{ von: { pos: [0, 1, 3], look: [0, 1, 0], fov: 40 } }, { vor: 1, kurve: n }], { a: 0, b: 10, zeit: () => 0 }), /urve/);
  }
  const zeit = { "@a": 5, "@b": 10 }, st = (...weg) => p({ weg });
  for (const [x, muster] of [[p({ bei: ["a", 0, 0] }), /bei/], [p({ bei: [0, 0] }), /bei/], [p({ dreh: "90" }), /dreh/], [p({ groesse: NaN }), /groesse/], [p({ schwer: 2 }), /schwer/], [p({ farbe: 1 }), /farbe/], [p({ bahn: 3, bei: undefined }), /Code/], [p({ traegt: "gewinner" }), /genau eins/], [p({ was: "fluessig" }), /straenge/],
    [st({ ab: "@a", traegt: "niemand" }), /niemand/], [st({ ab: "@a" }), /entweder/], [st({ ab: "@x", bei: [0, 0, 0] }), /@x/], [st({ ab: "@a", bei: [0, NaN, 0] }), /drei Zahlen/], [st({ ab: "@a", bei: [0, 0, 0], dauer: 0 }), /dauer/], [st({ ab: "@a", bei: [0, 0, 0], kurve: "impuls" }), /impuls/], [st({ ab: "@a", bei: [0, 0, 0] }, { ab: "@b", traegt: "gewinner" }), /bevor/], [{ cast: [f()], requisiten: [{ was: "tasse", bei: [0, 0, 0] }, { was: "tasse", bei: [1, 0, 0] }] }, /mehrfach/],
    [{ cast: [f("auftritt_rechts", [{ word: "@a", walk: "mitte_links", dur: 12 }])] }, /zu kurz/], [{ cast: [f("auftritt_rechts", [{ word: "@a", walk: "mitte_links" }, { word: "@b", walk: "pult" }])] }, /vorige Gang/], [{ cast: [f("pult", [], { haltung: { blick: { an: "gewinner.ohr" } } })] }, /ohr/]]) assert.match(pruef(x, zeit), muster);
});
