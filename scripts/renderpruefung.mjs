// Ein Export gilt erst als bestanden, wenn die Prüfung nachweislich lief und nichts fand. Alles andere ist ein Fehler:
// Programm fehlt, Abbruch durch Signal, falsche Bildzahl, zerstörte Bilder. Findet nur den bekannten Kachelfehler, keine allgemeine Bildprüfung.
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
const venv = path.join(process.env.CLIPS_HOME ?? path.join(os.homedir(), "claud-clips-work"), "venv-qwen/bin/python");
export const PYTHON = process.env.PYTHON ?? (fs.existsSync(venv) ? venv : "python3"), SKRIPT = fileURLToPath(new URL("bildfehler.py", import.meta.url));

/** null = sauber beendet, sonst der Grund. `status` ist null, wenn das Programm nicht startet oder abgebrochen wird */
export const prozessFehler = (p) => p.error ? `Start fehlgeschlagen: ${p.error.code ?? p.error.message}` : p.signal ? `abgebrochen durch ${p.signal}` : p.status !== 0 ? `Ende mit Code ${p.status}` : null;
const lauf = (python, args) => { const p = spawnSync(python, args, { encoding: "utf8" }); return { grund: prozessFehler(p), text: `${p.stdout ?? ""}${p.stderr ?? ""}`.trim() }; };
/** vor dem Render: Kann die Prüfung überhaupt laufen? */
export const bereit = (python = PYTHON, skript = SKRIPT) => lauf(python, [skript, "--bereit"]);
export const pruefe = (video, bilder, python = PYTHON, skript = SKRIPT) => {
  if (!Number.isInteger(bilder) || bilder < 1) return { grund: `erwartete Bildzahl ungültig: ${bilder}`, text: "" };
  const r = lauf(python, [skript, "--bilder", String(bilder), video]);
  return r.grund || r.text.split(/\r?\n/).includes(`BESTANDEN ${bilder}`) ? r : { ...r, grund: "Prüfung lief ohne Ergebnis" };
};
/** Export unter vorläufigem Namen, der richtige Name erst nach bestandener Prüfung. Vorhandenes wird nie überschrieben */
export const abnahme = (vorlaeufig, ziel, bilder, ...rest) => {
  const r = pruefe(vorlaeufig, bilder, ...rest), name = r.grund ? ziel.replace(/(\.\w+)$/, ".FEHLER$1") : ziel;
  if (fs.existsSync(name)) return { ...r, grund: r.grund ?? `${name} gibt es schon`, datei: vorlaeufig };
  if (fs.existsSync(vorlaeufig)) fs.renameSync(vorlaeufig, name); return { ...r, datei: name };
};
