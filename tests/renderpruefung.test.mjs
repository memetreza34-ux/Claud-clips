// Abnahme eines Exports: Nur eine Prüfung, die lief und nichts fand, darf bestehen
import assert from "node:assert/strict"; import { spawnSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { test } from "node:test";
import { PYTHON, abnahme, bereit, prozessFehler, pruefe } from "../scripts/renderpruefung.mjs";
const D = fs.mkdtempSync(path.join(os.tmpdir(), "abnahme-")); test.after(() => fs.rmSync(D, { recursive: true }));
const skript = (n, code) => { const p = path.join(D, n); fs.writeFileSync(p, code); return p; }, NODE = process.execPath;
const datei = (n) => { const p = path.join(D, n); fs.writeFileSync(p, "x"); return p; };
test("fehlendes Programm, Signal und Fehlercode sind Fehler, auch wenn status null ist", () => {
  const p = spawnSync("/gibt/es/nicht"); assert.equal(p.status, null); assert.match(prozessFehler(p), /ENOENT/);
  assert.match(pruefe("x.mp4", 270, "/gibt/es/nicht").grund, /ENOENT/); assert.match(bereit("/gibt/es/nicht").grund, /ENOENT/);
  assert.match(pruefe("x.mp4", 270, NODE, skript("sig.cjs", "process.kill(process.pid, 'SIGKILL'); setTimeout(() => {}, 9999)")).grund, /SIGKILL/);
  assert.match(pruefe("x.mp4", 270, NODE, skript("zwei.cjs", "process.exit(2)")).grund, /Code 2/); assert.equal(prozessFehler({ status: 0, signal: null }), null);
});
test("stille Prüfung und ungültige Bildzahl bestehen nicht", () => {
  assert.match(pruefe("x.mp4", 270, NODE, skript("stumm.cjs", "")).grund, /ohne Ergebnis/); for (const n of [0, NaN, undefined, 1.5]) assert.match(pruefe("x.mp4", n).grund, /ungültig/);
});
test("nur die ganze Zeile zählt: 2700 ist nicht 270", () => {
  for (const [i, t] of ["BESTANDEN 2700", "BESTANDEN 270 fast", "NICHT BESTANDEN 270", "BESTANDEN 27"].entries()) assert.match(pruefe("x.mp4", 270, NODE, skript(`zeile${i}.cjs`, `console.log(${JSON.stringify(t)})`)).grund, /ohne Ergebnis/, t);
  assert.equal(pruefe("x.mp4", 270, NODE, skript("zeile.cjs", "console.log('x.mp4: 0 kaputte Bilder\\nBESTANDEN 270')")).grund, null);
});
test("fehlerhafter Export bekommt nie den richtigen Namen, Vorhandenes bleibt erhalten", () => {
  const gut = skript("gut.cjs", "console.log('BESTANDEN 270')"), schlecht = skript("schlecht.cjs", "process.exit(1)"), z = path.join(D, "film.mp4");
  let r = abnahme(datei("a.mp4"), z, 270, NODE, schlecht); assert.ok(r.grund); assert.equal(r.datei, path.join(D, "film.FEHLER.mp4")); assert.equal(fs.existsSync(z), false);
  r = abnahme(datei("b.mp4"), z, 270, NODE, gut); assert.equal(r.grund, null); assert.ok(fs.existsSync(z)); fs.writeFileSync(z, "alt");
  r = abnahme(datei("c.mp4"), z, 270, NODE, gut); assert.match(r.grund, /gibt es schon/); assert.equal(fs.readFileSync(z, "utf8"), "alt");
});
const da = !bereit().grund && !spawnSync("ffmpeg", ["-version"]).error;
test("echtes kleines Video: richtige Bildzahl besteht, falsche und unlesbare Datei nicht", { skip: !da && "numpy oder ffmpeg fehlt" }, () => {
  const v = path.join(D, "echt.mp4"); assert.equal(spawnSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "testsrc2=size=180x320:rate=30", "-frames:v", "12", v]).status, 0);
  assert.equal(pruefe(v, 12, PYTHON).grund, null); const r = pruefe(v, 13, PYTHON); assert.ok(r.grund); assert.match(r.text, /12 Bilder, erwartet 13/); assert.ok(pruefe(datei("müll.mp4"), 12, PYTHON).grund);
});
