// Figurenstandard C: Zeichnung, Licht, Reichweite, Gefühle, Handprüfung und Bildaufbau. Rechnet mit dem Plan des Bewegungstests, kein Render.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { buehneFuer } from "../scripts/skizze.mjs";
import { buehneVon } from "../scripts/bewegungsbogen.mjs";
import { kontakte } from "../scripts/kontakte_pruefen.mjs";
import { regiefehler } from "../scripts/bild_pruefen.mjs";
import { modul, reaktion } from "../scripts/gefuehle.mjs";
import { laden } from "../scripts/ts_bundle.mjs";

const PLAN = JSON.parse(readFileSync("projects/bewegungstest/shots.json", "utf8")), M = await modul(), Z = await laden(`export * from "./src/lib/figurlicht.ts"; export { lidStand } from "./src/lib/figur.ts";`);
const mit = async (aendern, tun, bau = buehneFuer) => { const d = mkdtempSync(path.join(os.tmpdir(), "varc-")), p = structuredClone(PLAN); aendern(p); try { const f = path.join(d, "shots.json"); writeFileSync(f, JSON.stringify(p)); return await tun(await bau(f)); } finally { rmSync(d, { recursive: true }); } };
/** ohne Raumbild: genügt für Hände und ist viel schneller */
const hand = (aendern, tun) => mit(aendern, tun, (f) => buehneVon(path.relative(process.cwd(), f)));
const bild = (X, i) => { const sh = X.M.SHOTS[i]; return regiefehler(X, sh, X.M.plan.shots[i]); }, hat = (l, re) => l.some((t) => re.test(t));
const GEFUEHLE = ["ueberrascht", "erschrickt", "misstraut", "konzentriert", "neugierig", "verlegen", "freut_sich", "aergert_sich", "fuerchtet_sich", "erleichtert"];

test("Lider: C ist in Ruhe wach, alte Figuren bleiben unverändert", () => {
  for (const l of [0.1, 0.3, 0.5, 1]) assert.ok(Z.lidStand({ stil: "C" }, l, 0) <= Z.lidStand({}, l, 0) + 1e-9); assert.ok(Z.lidStand({ stil: "C" }, 0.3, 0) < 0.2); assert.ok(Z.lidStand({ stil: "C" }, 1, 0) > 0.95);
});
test("Zehn Gefühle: jedes unterscheidet sich in Gesicht und Körper von jedem anderen", () => {
  for (const wer of ["robert", "filialleiter"]) {
    const H = GEFUEHLE.map((r) => reaktion(M, PLAN.people[wer], r, 34));
    for (let i = 0; i < H.length; i++) for (let j = 0; j < i; j++) {
      const a = H[i], b = H[j]; assert.notDeepEqual(a.miene, b.miene, `${GEFUEHLE[i]}/${GEFUEHLE[j]} gleiche Miene`);
      const d = Math.hypot(a.links.zu[0] - b.links.zu[0], a.links.zu[1] - b.links.zu[1]) + Math.hypot(a.rechts.zu[0] - b.rechts.zu[0], a.rechts.zu[1] - b.rechts.zu[1]) + 3 * Math.abs(a.beuge - b.beuge) + 2 * Math.abs(a.schulter - b.schulter) + 2 * Math.abs(a.kopf.nick - b.kopf.nick) + 2 * Math.abs(a.kopf.dreh - b.kopf.dreh);
      assert.ok(d > 20, `${wer}: ${GEFUEHLE[i]}/${GEFUEHLE[j]} nur ${d.toFixed(0)} auseinander`);
    }
  }
});
test("Wesen: lebhaft und steif zeigen dasselbe Gefühl mit anderen Händen", () => {
  for (const r of ["ueberrascht", "erschrickt", "misstraut", "neugierig", "freut_sich", "aergert_sich", "fuerchtet_sich"]) { const [a, b] = ["lebhaft", "steif"].map((wesen) => reaktion(M, { ...PLAN.people.robert, wesen }, r, 34)), d = ["links", "rechts"].reduce((s, q) => s + Math.hypot(a[q].zu[0] - b[q].zu[0], a[q].zu[1] - b[q].zu[1]), 0); assert.ok(d > 30, `${r}: ${d.toFixed(0)}`); }
});
test("Der Bewegungstest selbst besteht Kontakt- und Bildprüfung", async () => {
  await mit(() => {}, async (X) => { assert.deepEqual((await kontakte(X)).fehler, []); for (const i of [0, 1, 2]) assert.deepEqual((await bild(X, i)).fehler, [], `Einstellung ${i + 1}`); });
});
test("Reichweite: Der Arm wird nie länger, zu weit weg ist ein Fehler", async () => {
  await hand((p) => { p.shots[1].requisiten[0].bei = [-0.35, 1, 0.12]; }, async (X) => { assert.ok(hat((await kontakte(X)).fehler, /näher heran/)); for (const f of [140, 180]) for (const { h } of X.stand(f).figuren) { const g = X.M.gelenke(h, 11); for (const q of ["links", "rechts"]) assert.ok(Math.hypot(g[q].h[0] - g[q].a[0], g[q].h[1] - g[q].a[1]) < 290); } });
});
test("Werkzeug ohne „mit“ stoppt, nebenbei und Gesten nicht", async () => {
  const ohne = (mehr) => (p) => { delete p.shots[1].handlungen; Object.assign(p.shots[1].cast[0].on[0].haltung.rechts, mehr); delete p.shots[1].cast[0].on[0].haltung.rechts.mit; };
  await hand(ohne({}), async (X) => assert.ok(hat((await kontakte(X)).fehler, /UNGEPRÜFT/)));
  await hand(ohne({ nebenbei: true }), async (X) => assert.ok(!hat((await kontakte(X)).fehler, /UNGEPRÜFT/)));
  await hand((p) => { ohne({})(p); delete p.figuren; }, async (X) => { const k = await kontakte(X); assert.ok(!hat(k.fehler, /UNGEPRÜFT/)); assert.ok(hat(k.hinweise, /UNGEPRÜFT/)); });
});
test("Entscheidender Kontakt: fehlendes oder falsches „mit“ und falsches Ziel stoppen", async () => {
  await hand((p) => { delete p.shots[1].handlungen[0].mit; }, async (X) => assert.ok(hat((await kontakte(X)).fehler, /„mit“ fehlt/)));
  await hand((p) => { p.shots[1].handlungen[0].mit = "tresorschluessel.zahn"; }, async (X) => assert.ok((await kontakte(X)).fehler.length));
  await hand((p) => { p.shots[1].handlungen[0].an = [0.6, 1.3, 0.2]; }, async (X) => assert.ok(hat((await kontakte(X)).fehler, /trifft das Ziel nicht/)));
});
test("Bildaufbau: fehlendes Motiv und Anschnitt sind Fehler, bewusster Vordergrund nicht", async () => {
  const nah = (p) => { const k = p.shots[2].kamera; k.length = 1; k[0].von.look = [0.75, 0.9, -2.85]; };
  await mit(nah, async (X) => assert.ok(hat((await bild(X, 2)).fehler, /nicht im Bild|abgeschnitten/)));
  await mit((p) => { nah(p); p.shots[2].motive = ["wachtmeister.kopf"]; p.shots[2].bewusst = ["anschnitt"]; }, async (X) => assert.ok(!hat((await bild(X, 2)).fehler, /nicht im Bild|abgeschnitten/)));
});
test("Bildaufbau: Ding vor dem Gesicht ist ein Fehler", async () => {
  await mit((p) => { p.shots[0].cast[1].at = "hinter_tisch"; }, async (X) => assert.ok(hat((await bild(X, 0)).fehler, /langer: ein Ding liegt vor dem Gesicht/)));
});
test("Figurenlicht: ohne Zusatzlicht im Plan rechnet die Figur wie früher, mit C ist die Hauptfigur heller als die hintere", async () => {
  await mit((p) => { delete p.figuren; }, async (X) => { const { lichtAuf } = await import("../scripts/skizze.mjs"), s = X.stand(240), { K, h } = s.figuren[0]; assert.ok(!lichtAuf(X, s, K, h, X.leute[K.wer])?.fuell?.some?.((v) => v > 0)); });
  assert.ok(Z.SOLL.nacht.haupt > Z.SOLL.nacht.neben && Z.SOLL.nacht.neben > Z.SOLL.nacht.hinten);
});
