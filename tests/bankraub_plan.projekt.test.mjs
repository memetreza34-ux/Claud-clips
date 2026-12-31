// Der fertige Plan des Bankraub-Shorts: Kamera, Hände, Untertitel, Zeiten. Reine Rechnung, kein Render.
import assert from "node:assert/strict"; import test from "node:test";
import { buehneVon } from "../scripts/bewegungsbogen.mjs"; import { bahnen } from "../scripts/bahnen_pruefen.mjs"; import { json, laden } from "../scripts/ts_bundle.mjs";
const P = json("projects/bankraub/shots.json"), W = json("projects/bankraub/voice/words.json"), kahl = (t) => t.replace(/["„“”]/g, "");
const X = await buehneVon("projects/bankraub/shots.json");

test("keine Kamera fährt durch oder zu nah an etwas vorbei, in keiner Einstellung", async () => { const l = await bahnen("bankraub"); assert.equal(l.length, P.shots.length); for (const e of l) assert.deepEqual(e.fehler, [], `Einstellung ${e.id}`); });
test("jede Hand erreicht ihr Ziel, kein Gelenk ist unbestimmt", () => { let n = 0; for (const sh of X.M.SHOTS) for (let f = sh.a; f < sh.b; f += 2) for (const { K, h } of X.stand(f).figuren) { const g = X.M.gelenke(h, 7); for (const s of ["links", "rechts"]) { n++; const d = Math.hypot(g[s].h[0] - h[s].zu[0], g[s].h[1] - h[s].zu[1]); assert.ok(d < 14, `Bild ${f} ${K.wer} ${s}: ${d}`); } } assert.ok(n > 2000); });
test("Untertitel: alle Wörter da, keine Gruppe kürzer als sechs Bilder, keine überlappt", async () => {
  const { gruppen } = await laden(`export * from "./src/lib/untertitel.ts";`), w = W.words ?? W, g = gruppen(w, 0.4, P.schreibweise);
  assert.equal(g.map((x) => x.w).join(" "), w.map((x) => kahl(x.w)).join(" ").replace("Siebenhundertfünfzig", "750")); g.forEach((x, i) => { assert.ok(x.b - x.a >= 6, `${x.w}: ${x.b - x.a}`); if (i) assert.ok(x.a >= g[i - 1].b, x.w); });
});
test("kein Ereignis hängt an einer unsicheren Wortzeit", () => {
  const w = W.words ?? W, l = json("projects/bankraub/voice/lines.json"), L = l.lines ?? l, nackt = (t) => t.replace(/[.,:;!?„“"–]/g, "").toLowerCase(); let n = 0, k = 0;
  const je = L.map((z) => w.slice(k, (k += z.text.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length))); assert.equal(k, w.length);
  for (const [name, e] of Object.entries(P.ereignisse)) if (e.ab.wort) { const t = je[e.ab.zeile].filter((x) => nackt(x.w) === nackt(e.ab.wort))[(e.ab.nr ?? 1) - 1]; assert.ok(t, `${name}: „${e.ab.wort}“ nicht in Zeile ${e.ab.zeile}`); assert.ok(!t.unsicher, `${name} an „${e.ab.wort}“`); n++; }
  assert.ok(n > 60, `nur ${n} geprüft`);
});
