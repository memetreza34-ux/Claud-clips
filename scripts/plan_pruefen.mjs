// Alle Bild- und Bewegungsprüfungen eines Plans auf einmal, vor jedem Render (scripts/renderweg.py): Stillstand, Hände und Werkzeuge, Kamerabahnen, Gesichter vor dem Hintergrund, versprochene Schrift, Blickwinkel. Kein Render, etwa eine Minute.
//   node scripts/plan_pruefen.mjs <name>            Ende mit 1 bei einem Fehler. Hinweise halten nicht auf, müssen aber gelesen werden
import { fileURLToPath } from "node:url";
import { bahnen } from "./bahnen_pruefen.mjs"; import { kontakte } from "./kontakte_pruefen.mjs"; import { stillstand } from "./stillstand_pruefen.mjs"; import { bildPruefen } from "./bild_pruefen.mjs"; import { buehneFuer } from "./skizze.mjs";

/** Eine Prüfung, die selbst abbricht, ist ein Fehler und nie ein Bestehen */
export const pruefungen = async (liste) => {
  const fehler = [], hinweise = [];
  for (const [name, tu] of liste) { try { const e = await tu(); fehler.push(...e.fehler.map((x) => `${name}: ${x}`)); hinweise.push(...(e.hinweise ?? []).map((x) => `${name}: ${x}`)); } catch (x) { fehler.push(`${name}: Prüfung abgebrochen (${String(x?.message ?? x).split("\n")[0]})`); } }
  return { fehler, hinweise };
};
/** Durchfahrten und zu enge Bahnen sind Fehler. Tempo und Drehung sind Geschmack (Peigneur hat zwei gewollte schnelle Fahrten), also Hinweise */
export const planPruefen = async (name) => {
  const X = await buehneFuer(`projects/${name}/shots.json`);
  return pruefungen([["Hände", () => kontakte(X)], ["Kamerabahn", async () => { const l = (await bahnen(name, 1, 999, X)).flatMap((e) => e.fehler.map((x) => `Einstellung ${e.id} ${x}`)), tempo = (x) => /m je Bild|Grad je Bild/.test(x); return { fehler: l.filter((x) => !tempo(x)), hinweise: l.filter(tempo) }; }], ["Stillstand", () => stillstand(X)], ["Bild", () => bildPruefen(X)]]);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error("usage: node scripts/plan_pruefen.mjs <name>"); process.exit(1); }
  const e = await planPruefen(process.argv[2]); for (const x of e.fehler) console.log(`FAIL ${x}`); for (const x of e.hinweise) console.log(`HINWEIS ${x}`);
  console.log(`${e.fehler.length} Fehler, ${e.hinweise.length} Hinweise`); process.exit(e.fehler.length ? 1 : 0);
}
