// Einstellungen eines Clips so, wie der Film sie benutzt: gelesen aus src/videos/<name>/shots.ts (PSHOTS), nicht neu gerechnet. Kein Render.
//
// usage: node scripts/export_shots.mjs <name> [ziel.json]     (ohne Ziel: Ausgabe auf stdout)
// Ergebnis: {"clip", "total", "shots": [{"id", "a", "b"}], "xfade": [[a, b], ...] | null}; xfade null = nicht bestimmbar.
// Gewollte Ruhe aus dem Plan zusätzlich als "ruhe": [[a, b], ...]; short_qa.py lässt dort ein stehendes Bild zu.
// Clips mit Regieplan (docs/REGIE.md) zusätzlich: "regie": {vorlauf, ende_sprache, ereignisse, toene, hinweise, licht}. Hier wird auch die
// Kamera jeder Einstellung aufgebaut, ein Fehler im Plan hält also schon den Export an.
// Fehlt etwas oder passt es nicht zusammen: Meldung, Ende mit 1, und es wird nichts geschrieben.
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, laden } from "./ts_bundle.mjs";

/** Liste der Mängel; leer = gültig */
export const pruefen = (shots, total) => {
  if (!Array.isArray(shots) || !shots.length) return ["keine Einstellungen (PSHOTS leer oder nicht exportiert)"];
  const f = [];
  if (!Number.isInteger(total)) f.push(`Gesamtlänge ungültig: ${total}`);
  if (shots[0].a !== 0) f.push(`erste Einstellung beginnt bei ${shots[0].a} statt 0`);
  shots.forEach((s, i) => {
    if (s.id !== i + 1) f.push(`Einstellung ${i + 1} hat die Nummer ${s.id}`);
    if (!Number.isInteger(s.a) || !Number.isInteger(s.b) || s.b <= s.a) f.push(`Einstellung ${s.id}: Bilder ${s.a}-${s.b} ungültig`);
    if (i && shots[i - 1].b !== s.a) f.push(`zwischen Einstellung ${i} (Ende ${shots[i - 1].b}) und ${i + 1} (Beginn ${s.a}) passt es nicht`);
  });
  const ende = shots[shots.length - 1].b;
  if (Number.isInteger(total) && ende !== total) f.push(`letzte Einstellung endet bei ${ende}, der Film bei ${total}`);
  return f;
};

export const einstellungen = async (name, o = {}) => {
  const dir = `src/videos/${name}`;
  if (!existsSync(path.join(ROOT, dir, "shots.ts"))) throw new Error(`${dir}/shots.ts fehlt`);
  const p = spawnSync("python3", ["-B", "scripts/aufnahme.py", "--clip", name], { cwd: ROOT, encoding: "utf8" }); // eine Regel für beide Sprachen
  if (p.status !== 0) throw new Error((p.stderr || String(p.error ?? "aufnahme.py fehlgeschlagen")).trim());
  let S = await laden(`export * from "./${dir}/shots.ts";`, o), total = S.TOTAL ?? S.END;
  const mangel = pruefen(S.PSHOTS, total);
  if (mangel.length) throw new Error(mangel.join("; "));
  if (S.T?.fassung === 2) {
    if (existsSync(path.join(ROOT, dir, "sets.ts"))) S = await laden(`export * from "./${dir}/shots.ts"; export * as SETZT from "./${dir}/sets.ts";`, o);
    const T = S.T, shots = S.PSHOTS.map(({ id, a, b }) => ({ id, a, b }));
    return { clip: name, total, shots, xfade: shots.filter((s) => T.BLENDEN[s.id]).map((s) => [s.a - T.BLENDEN[s.id], s.a]),
      ...(T.RUHE?.length ? { ruhe: T.RUHE.map(({ a, b }) => [a, b]) } : {}),
      regie: { vorlauf: T.VORLAUF, ende_sprache: T.SPRACHENDE, ereignisse: T.EREIGNISSE, toene: T.TOENE, hinweise: [...new Set(T.hinweise)], ...(S.SETZT?.LOOK ? { licht: { look: S.SETZT.LOOK.look, einstellungen: S.SETZT.LOOK.protokoll } } : {}) } };
  }
  let XF = S.XF, hinweis;
  if (!XF && existsSync(path.join(ROOT, dir, "sets.ts"))) {
    try { XF = (await laden(`export { XF } from "./${dir}/sets.ts";`, o)).XF; } catch (e) { hinweis = `Überblendungen nicht bestimmbar: ${String(e.message ?? e).split("\n")[0]}`; }
  }
  const { FADE } = await laden('export { FADE } from "./src/lib/schnitt.ts";', o), shots = S.PSHOTS.map(({ id, a, b }) => ({ id, a, b }));
  const xfade = XF ? shots.filter((s) => XF.has(s.id)).map((s) => [Math.max(0, s.a - FADE), s.a]) : null;
  return { clip: name, total, shots, xfade, ...(hinweis ? { hinweis } : {}) };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name, ziel] = process.argv.slice(2);
  if (!name) { console.error("usage: node scripts/export_shots.mjs <name> [ziel.json]"); process.exit(1); }
  try {
    const text = JSON.stringify(await einstellungen(name));
    if (ziel) writeFileSync(ziel, text); else console.log(text);
  } catch (e) { console.error(`FEHLER Einstellungen von ${name}: ${e.message}`); process.exit(1); }
}
