// Alle Prüfungen mit einem Befehl: `npm test`. Kein Render, kein Netz, keine T7, kein Sprachmodell.
//   npm test                 alles
//   npm test -- --schnell    nur künstliche Daten (ohne *.projekt.test.mjs und ohne Typprüfung)
// Dateien *.projekt.test.mjs lesen vorhandene Clips (lines/words/shots.json und src/videos), sonst nichts.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), schnell = process.argv.includes("--schnell");
const venv = path.join(process.env.CLIPS_HOME ?? path.join(os.homedir(), "claud-clips-work"), "venv-qwen/bin/python");
const PY = existsSync(venv) ? venv : "python3"; // nur für numpy; fehlt es, werden diese Tests als übersprungen gemeldet
const mjs = readdirSync(path.join(ROOT, "tests")).filter((f) => f.endsWith(".test.mjs")), projekt = mjs.filter((f) => f.includes(".projekt."));
const zahl = (t, re) => Number(t.match(re)?.[1] ?? 0);
const node = (dateien) => () => {
  const r = lauf(process.execPath, ["--test", "--test-reporter=tap", ...dateien.map((f) => `tests/${f}`)]);
  const n = (k) => zahl(r.text, new RegExp(`^# ${k} (\\d+)`, "m"));
  return { ...r, gut: n("pass"), schlecht: n("fail") + n("cancelled"), aus: n("skipped"), offen: n("todo") };
};
const py = (ordner) => () => {
  const r = lauf(PY, ["-m", "unittest", "discover", "-s", ordner, "-p", "test_*.py", "-t", ordner]);
  const alle = zahl(r.text, /Ran (\d+) test/), aus = zahl(r.text, /skipped=(\d+)/), schlecht = zahl(r.text, /failures=(\d+)/) + zahl(r.text, /errors=(\d+)/);
  return { ...r, gut: alle - aus - schlecht, schlecht, aus, offen: 0 };
};
const befehl = (cmd, args) => () => { const r = lauf(cmd, args); return { ...r, gut: r.code ? 0 : 1, schlecht: r.code ? 1 : 0, aus: 0, offen: 0 }; };
const lauf = (cmd, args) => { const p = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26, env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }); return { code: p.status ?? 1, text: `${p.stdout ?? ""}${p.stderr ?? ""}${p.error ?? ""}` }; };

const GRUPPEN = [
  ["Zeit, Kamera, Werkzeuge (künstlich)", node(mjs.filter((f) => !projekt.includes(f)))],
  ["Python: Sprache, Prüfer (künstlich)", py("tests")],
  ["Python: Videomessung (künstlich)", py("scripts/analysis")],
  ...(schnell ? [] : [
    ...(projekt.length ? [["Vorhandene Clips (nur lesen)", node(projekt)]] : []),
    ["Tabellen aus Phase 02", befehl("python3", ["scripts/analysis/phase02_check.py"])],
    ["TypeScript ohne Fehler", befehl(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit", "-p", "."])],
  ]),
];
let rot = 0;
for (const [name, los] of GRUPPEN) {
  const r = los(), fehler = r.schlecht > 0 || r.code !== 0 || r.gut + r.aus === 0;
  if (fehler) { rot++; console.log(r.text.trim()); }
  console.log(`${fehler ? "FAIL" : "PASS"}  ${name.padEnd(38)} ${r.gut} bestanden, ${r.schlecht} fehlgeschlagen, ${r.aus} übersprungen, ${r.offen} offen`);
}
if (schnell) console.log("NOT_CHECKED  vorhandene Clips, Tabellen, TypeScript (--schnell)");
console.log(rot ? `\nFAIL: ${rot} Gruppe(n)` : schnell ? "\nTeilprüfung bestanden" : "\nPASS: alle Gruppen");
process.exit(rot ? 1 : 0);
