// Sitzen, Aufstehen, neue Kleidung, Orte und Kamerafahrten für den Bankraub. Reine Rechnung, kein Render.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os"; import path from "node:path"; import test from "node:test";
import { buehneVon } from "../scripts/bewegungsbogen.mjs";
import { pruefe } from "../scripts/fahrt_pruefen.mjs";
import { SvgFlaeche } from "../scripts/figurenblatt.mjs";
import { json, laden } from "../scripts/ts_bundle.mjs";

const plan = (cast, extra = {}) => ({ fassung: 2, look: "lampen", bewegung: "natuerlich", raumfest: true, ende: { bild: 90 }, people: json("projects/bankraub/figuren.json"), ereignisse: { auf: { ab: { bild: 30 } } },
  shots: [{ place: "funkwohnung", light: "night", zweck: "Test", kamera: [{ von: { pos: [0.12, 1.4, 3.3], look: [0.12, 1.02, -0.5], fov: 56 } }], cast, ...extra }] });
const mit = async (P, tu) => { const d = mkdtempSync(path.join(os.tmpdir(), "bank-")), f = path.join(d, "plan.json"); writeFileSync(f, JSON.stringify(P)); try { return await tu(path.relative(process.cwd(), f)); } finally { rmSync(d, { recursive: true }); } };
const weit = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

test("Aufstehen: Füße bleiben am Boden stehen, Beine behalten ihre Länge, der Kopf kommt hoch", () => mit(plan([{ who: "robert", at: "stuhl", haltung: { sitz: 1, dreh: 20 }, on: [{ word: "@auf", haltung: { sitz: 0 }, dauer: 24 }] }]), async (f) => {
  const X = await buehneVon(f), st = Array.from({ length: 45 }, (_, i) => X.stand(20 + i).figuren[0]), kopf = (s) => X.M.imRaum(s.K.pos, s.K.k, X.stand(20).auge, X.M.gelenke(s.h).kopf).y;
  for (const n of [0, 1]) for (const s of st) assert.ok(weit(s.K.fuesse[n].bei, st[0].K.fuesse[n].bei) < 0.02, "Fuß rutscht");
  for (const s of st) for (const b of X.M.gelenke(s.h).beine) for (const p of [b.h ?? b.a, b.k, b.f]) assert.ok(p.every(Number.isFinite));
  // Hüfte im Stehen 0,66 m, auf dem Stuhl Sitzfläche 0,46 m plus 13 Zeichenmaße Polster: Der Kopf muss um genau diesen Rest steigen
  const soll = 306 * 0.00216 - 0.46 - 13 * 0.00216, ist = kopf(st.at(-1)) - kopf(st[0]); assert.ok(Math.abs(ist - soll) < 0.04, `Kopf steigt ${ist.toFixed(2)} statt ${soll.toFixed(2)} m`);
}));
test("Sitzen ohne Sitzplatz wird beim Laden gemeldet", () => mit(plan([{ who: "robert", at: "tuer", haltung: { sitz: 1 } }]), async (f) => { await assert.rejects(buehneVon(f), /Sitzplatz|sitz/i); }));
test("Sitzende bekommen eine längere Karte, Stehende die alte", async () => { const { kartenHoehe } = await laden('export { kartenHoehe } from "./src/lib/spiel.ts";'); assert.equal(kartenHoehe({ haltung: { sitz: 0 } }), 1100); assert.ok(kartenHoehe({ haltung: { sitz: 1 } }) > 1200); });
test("Stehende Figuren aus alten Clips sind Strich für Strich unverändert", async (t) => {
  try { execFileSync("git", ["cat-file", "-e", "516615e"], { stdio: "ignore" }); } catch { return t.skip("alter Stand 516615e nicht im Verlauf"); }
  const code = 'export { zeichneFigur } from "./src/lib/figur.ts"; export { haltungAus } from "./src/lib/spiel.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { CAST } from "./src/sets/place.ts";', [neu, alt] = [await laden(code), await laden(code, { ref: "516615e" })];
  const H = [{}, { dreh: 30, beuge: 8, kopf: { dreh: 35, nick: 8 }, miene: "schreck", rechts: { zu: [450, 440], griff: "offen" } }, { dreh: -60, kopf: { dreh: -50 }, miene: "vorfreude", links: { zu: [220, 640], griff: "henkel" } }], bild = (M, w, h) => { const c = new SvgFlaeche(); M.zeichneFigur(new M.Pen(c), M.CAST[w], M.haltungAus(h), "alles", { seed: 11 }); return c.svg().replace(/\b[cv]\d+\b/g, "#"); };
  for (const w of Object.keys(alt.CAST).filter((k) => alt.CAST[k].hair)) for (const h of H) assert.equal(bild(neu, w, h), bild(alt, w, h), w);
});
test("Kontrollbilder: Pläne laden, Köpfe im Bild, kein Fuß unter der Karte", async () => {
  for (const n of "abcd") { const X = await buehneVon(`projects/bankraub/kontrollbild_${n}.json`), s = X.stand(40); assert.ok(s.figuren.length, n);
    for (const { K, h } of s.figuren) { const [x, y] = X.pix(X.M.imRaum(K.pos, K.k, s.auge, X.M.gelenke(h).kopf).toArray(), 1, 1); assert.ok(x > 0.05 && x < 0.95 && y > 0.05 && y < 0.8, `${n} ${K.wer} ${x.toFixed(2)} ${y.toFixed(2)}`); for (const b of X.M.gelenke(h).beine) assert.ok(b.f[1] < 1130, `${n} ${K.wer} Fuß bei ${b.f[1]}`); } }
});
test("Kamerafahrten durch die Orte stoßen nirgends an", async () => { for (const [n, F] of Object.entries(json("projects/bankraub/fahrten.json"))) assert.deepEqual((await pruefe(F)).fehler, [], n); });
test("Die Prüfung merkt, wenn eine Fahrt durch die geschlossene Tür geht", async () => { const e = await pruefe({ place: "unterwelt", sekunden: 2, punkte: [{ pos: [0, 1.5, 3], look: [0, 1.4, -3] }, { pos: [0, 1.5, -1.5], look: [0, 1.2, -4] }] }); assert.ok(e.stoss.length); });
