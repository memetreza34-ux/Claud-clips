// Gefühle als Bogen: eine Zeile je Figur, eine Spalte je Reaktion, aus derselben Rechnung wie im Film. Kein Render, wenige Sekunden.
//   node scripts/gefuehle.mjs <shots.json> <ziel.svg> [figur,figur|alle] [reaktion,…|alle] [grad, sonst 20] [bild nach dem Auslöser, sonst 34]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { laden } from "./ts_bundle.mjs";
import { SvgFlaeche } from "./figurenblatt.mjs";
import { MARKEN } from "./rundum.mjs";

export const modul = () => laden(`export { alsE } from "./src/lib/figur_e.ts"; export * as A from "./src/sets/auftritt.ts"; export * from "./src/lib/figur.ts"; export { spieleReaktionen } from "./src/sets/clip.ts"; export { REAKTIONEN, WESEN } from "./src/lib/reaktion.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { CAST } from "./src/sets/place.ts"; export * as THREE from "three";`);
/** fertige Haltung `f` Bilder nach dem Auslöser; das Ziel liegt schräg vor der Figur in Brusthöhe */
export const reaktion = (M, anzug, name, f, grad = 20, mehr = {}) => {
  const def = { marks: { ...MARKEN, neben: { x: -0.9, z: 0.5, note: "" } }, angles: {}, punkte: {} }, ruhe = { links: { zu: [205, 672], griff: "locker", finger: 90 }, rechts: { zu: [395, 672], griff: "locker", finger: 90 } };
  const plan = { fassung: 2, figuren: anzug.stil ?? "C", people: { er: { ...anzug, stil: anzug.stil ?? "C" }, sie: { ...anzug, stil: anzug.stil ?? "C" } }, shots: [{ place: "x", cast: [{ who: "er", at: "platz", richtung: 0, bewegung: "natuerlich", haltung: structuredClone(ruhe) }, { who: "sie", at: "neben", richtung: 0, haltung: structuredClone(ruhe) }], reaktionen: [{ reaktion: name, wer: "er", ab: "@10", ziel: [1.1, 0.9, 1.6], halten: 60, ...(name === "schaut_mit" && { ueber: "sie" }), ...mehr }] }] }, T = { fassung: 2, beat: (_i, x) => +x.replace("@", ""), hinweise: [] };
  M.spieleReaktionen(plan, T, { x: def }); const w = { def, T, plans: plan.shots, people: plan.people }, a = (grad * Math.PI) / 180, cam = new M.THREE.Vector3(4 * Math.sin(a), 1.2, 4 * Math.cos(a)), S = M.A.auftritt(w, 1, 10 + f); return M.A.fertig(w, 1, 10 + f, S, S.koerper[0], cam);
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , datei, ziel, wer = "alle", was = "alle", grad = "20", bild = "34"] = process.argv, M = await modul(), plan = JSON.parse(readFileSync(datei, "utf8")), leute = Object.fromEntries(Object.entries(plan.people).map(([n, a]) => [n, plan.figuren === "C" ? { ...a, stil: "C" } : M.alsE(a)])), R = was === "alle" ? M.REAKTIONEN : was.split(","), P = wer === "alle" ? Object.keys(leute) : wer.split(","), W = 640, H = 1110, aus = [];
  P.forEach((p, y) => R.forEach((r, x) => { const g = new SvgFlaeche(); M.zeichneFigur(new M.Pen(g), leute[p], reaktion(M, leute[p], r, +bild, +grad), "alles", { seed: 11 }); aus.push(`<svg x="${x * W}" y="${y * H}" width="${W}" height="${H}" viewBox="-20 -80 640 1110"><rect x="-20" y="-80" width="640" height="1110" fill="#9db4b8"/>${g.svg()}<text x="0" y="-30" font-size="44" font-family="sans-serif">${r}</text></svg>`); }));
  const S = Math.max(R.length * W, P.length * H); writeFileSync(ziel, `<svg xmlns="http://www.w3.org/2000/svg" width="${S / 3}" height="${S / 3}" viewBox="0 0 ${S} ${S}">${aus.join("")}</svg>`); console.log(ziel);
}
