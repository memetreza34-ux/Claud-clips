// Untertitel neuer Clips (docs/UNTERTITEL.md): Aufteilung und Größe gerechnet, Schrift einmal in echtem Chrome vermessen. Kein Bild.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { laden } from "../scripts/ts_bundle.mjs";
import { angaben, masse } from "../scripts/schrift_masse.mjs";
const U = await laden(`export * from "./src/lib/untertitel.ts"; export { RAENDER } from "./src/lib/bildfeld.ts";`), { gruppen, groesse, breite, SATZ } = U;
const lies = (n) => JSON.parse(readFileSync(`projects/${n}/voice/words.json`, "utf8")), W = lies("peigneur"), JAHR = { "neunzehnhundertachtzig": "1980" };
/** gleich schnelle Wörter, d Sekunden je Wort */
const rede = (text, d = 0.1) => text.split(" ").map((w, i) => ({ w, s: i * d, e: (i + 1) * d - 0.01 }));
const kahl = (t) => t.replace(/["„“”]/g, "");

test("kein Wort fehlt, keins doppelt, Reihenfolge und Beginn stimmen, nichts überlappt", () => {
  for (const n of ["peigneur", "rattenschwanz", "gertie", "millenium"]) {
    const w = lies(n), g = gruppen(w); assert.equal(g.map((x) => x.w).join(" "), w.map((x) => kahl(x.w)).join(" "), n);
    let i = 0; for (const x of g) { assert.equal(x.a, Math.round(w[i].s * 30), `${n}: ${x.w}`); i += x.w.split(" ").length; }
    g.slice(1).forEach((x, k) => assert.ok(x.a >= g[k].b, `${n}: ${x.w}`));
  }
});
test("höchstens drei Wörter, nie breiter als der freie Streifen, Schrift nie kleiner als erlaubt", () => {
  for (const n of ["peigneur", "rattenschwanz", "gertie", "millenium"]) for (const x of gruppen(lies(n), 0.4, JAHR)) {
    assert.ok(x.w.split(" ").length <= 3, x.w); const g = groesse(x.w); assert.ok(g >= SATZ.klein && g <= SATZ.groesse, x.w); assert.ok(breite(x.w, g) <= SATZ.breite + 1, `${n}: ${x.w} ${breite(x.w, g)}`);
  }
  assert.ok(groesse("Donaudampfschifffahrt") < SATZ.groesse);
});
test("schnelle Wörter stehen zusammen, langsame allein (Q-30)", () => {
  const kurz = (g) => g.filter((x) => x.b - x.a < 8).length;
  assert.equal(kurz(gruppen(W)), 0); assert.ok(kurz(U.spannen(W, "short", 0.4)) > 100);
  assert.deepEqual(gruppen(rede("Er lief ganz weg.")).length, 2); assert.equal(gruppen(rede("Er lief ganz weg.", 0.5)).length, 4);
});
test("Satzende und Pause trennen, ein Artikel hängt nur hinten, wenn es sonst zu schnell würde", () => {
  assert.deepEqual(gruppen(rede("Weg. Er ist weg.")).map((x) => x.w)[0], "Weg.");
  const p = rede("Er ging heim"); p[2].s += 1; p[2].e += 1; const g = gruppen(p); assert.deepEqual(g.map((x) => x.w), ["Er ging", "heim"]); assert.ok(g[0].b < g[1].a, "in der Pause steht nichts");
  const letzte = gruppen(W, 0.4, JAHR).filter((x) => /\b(der|die|das|ein|den|im)$/i.test(x.w)); assert.deepEqual(letzte.map((x) => x.w), ["Wer hat den", "War es der"]);
});
test("Schreibweise ersetzt nur das ganze Wort und lässt das Satzzeichen stehen", () => {
  assert.ok(gruppen(W, 0.4, JAHR).some((x) => x.w === "1980:")); assert.equal(gruppen(rede("See Seen"), 0.4, { See: "Teich" })[0].w, "Teich Seen");
  assert.ok(gruppen([{ w: "–", s: 0, e: 0.4 }]).length === 1); assert.deepEqual(gruppen([]), []);
});
test("Untertitel liegen über den Knöpfen und in dem Band, das die Kameraprüfung freihält", () => {
  const hoch = (SATZ.groesse * 1.15 + SATZ.rand) / 1920 / 2, [o, u] = U.RAENDER.short.text; assert.ok(0.775 - hoch >= o && 0.775 + hoch <= u); assert.ok(0.775 + hoch < 1 - U.RAENDER.short.unten);
  assert.ok(540 + (SATZ.breite + SATZ.rand) / 2 <= 960);
});
test("Breitentabelle gehört zur Schriftdatei, die Lizenz steht in der Datei", () => {
  assert.deepEqual(JSON.parse(readFileSync("src/lib/schriftmasse.json", "utf8")), masse()); assert.match(angaben()[13], /SIL Open Font License/);
  for (const z of new Set(W.flatMap((w) => [...kahl(w.w)]))) assert.ok(masse()[z], `Zeichen ${z} fehlt in der Schrift`);
});
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
test("Chrome lädt die Schrift und misst höchstens so breit wie gerechnet", { skip: existsSync(CHROME) ? false : "Chrome fehlt", timeout: 60000 }, () => {
  const dir = mkdtempSync(path.join(tmpdir(), "schrift-")), g = gruppen(W, 0.4, JAHR).map((x) => x.w); try {
    writeFileSync(path.join(dir, "p.html"), `<!doctype html><meta charset="utf-8"><body><script>const b=Uint8Array.from(atob("${readFileSync("public/schrift/Poppins-ExtraBold.otf").toString("base64")}"),c=>c.charCodeAt(0));
      const f=new FontFace("S",b.buffer),p=document.createElement("pre");p.id="aus";document.body.append(p);
      f.load().then(()=>{document.fonts.add(f);const c=document.createElement("canvas").getContext("2d");c.font="84px S";p.textContent=JSON.stringify(${JSON.stringify(g)}.map(t=>c.measureText(t).width))},e=>{p.textContent=JSON.stringify(String(e))})</script>`);
    const dom = execFileSync(CHROME, ["--headless=new", "--no-first-run", `--user-data-dir=${path.join(dir, "profil")}`, "--virtual-time-budget=4000", "--dump-dom", `file://${path.join(dir, "p.html")}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 50000 });
    const e = JSON.parse(dom.match(/<pre id="aus">([^]*?)<\/pre>/)[1]); assert.ok(Array.isArray(e), String(e));
    e.forEach((b, i) => assert.ok(b <= breite(g[i]) + 6 && b > breite(g[i]) * 0.9, `${g[i]}: Chrome ${b}, gerechnet ${breite(g[i])}`));
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
});
