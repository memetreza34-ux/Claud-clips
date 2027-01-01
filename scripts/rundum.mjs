// Figuren aus allen Richtungen: Die Figur steht fest im Raum (`richtung`), die Kamera fährt im Kreis. Gleiche Rechnung und Zeichnung wie im Film, ohne Render.
//   node scripts/rundum.mjs <shots.json> <ziel.svg> [figur,figur|alle] [schritt in Grad, sonst 45] [schlicht]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { laden } from "./ts_bundle.mjs";
import { SvgFlaeche } from "./figurenblatt.mjs";

export const modul = () => laden(`export * as A from "./src/sets/auftritt.ts"; export * from "./src/lib/figur.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { CAST } from "./src/sets/place.ts"; export * as THREE from "three";`);
export const MARKEN = { platz: { x: 0, z: 0, note: "" }, stuhl: { x: 0, z: 0, sitz: 0.46, note: "" } };
/** fertige Haltung einer Figur, gesehen aus `grad` (0 = von vorn), 4 m entfernt, Kamera in Augenhöhe `hoch` */
export const ansicht = (M, c, leute, grad, hoch = 1.2, f = 0) => {
  const w = { def: { marks: MARKEN }, T: { beat: (_i, x) => +x.replace("@", "") }, plans: [{ place: "x", cast: [c] }], people: leute }, a = (grad * Math.PI) / 180, cam = new M.THREE.Vector3(4 * Math.sin(a), hoch, 4 * Math.cos(a)), S = M.A.auftritt(w, 1, f);
  return M.A.fertig(w, 1, f, S, S.koerper[0], cam);
};
export const bild = (M, anzug, h) => { const g = new SvgFlaeche(); M.zeichneFigur(new M.Pen(g), anzug, h, "alles", { seed: 11 }); return g.svg(); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , datei, ziel, wer = "alle", schritt = "45", stil] = process.argv, M = await modul(), leute = { ...M.CAST, ...JSON.parse(readFileSync(datei, "utf8")).people }, namen = wer === "alle" ? Object.keys(JSON.parse(readFileSync(datei, "utf8")).people) : wer.split(","), n = Math.round(360 / +schritt), W = 640, H = 1150, aus = [];
  namen.forEach((who0, y) => { const [who, sitzt] = who0.split(":"); for (let i = 0; i < n; i++) {
    const h = ansicht(M, { who, at: sitzt ? "stuhl" : "platz", richtung: 0, haltung: sitzt ? { sitz: 1 } : {} }, leute, i * +schritt);
    aus.push(`<svg x="${i * W}" y="${y * H}" width="${W}" height="${H}" viewBox="-20 -120 640 1150"><rect x="-20" y="-120" width="640" height="1150" fill="#9db4b8"/><rect x="-20" y="960" width="640" height="90" fill="#7d9296"/>${bild(M, { ...leute[who], ...(stil && { schlicht: true }) }, h)}<text x="0" y="-80" font-size="36" font-family="sans-serif">${who} ${i * +schritt}</text></svg>`);
  } });
  const S = Math.max(n * W, namen.length * H); mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true });
  writeFileSync(ziel, `<svg xmlns="http://www.w3.org/2000/svg" width="${S / 2}" height="${S / 2}" viewBox="0 0 ${S} ${S}">${aus.join("")}</svg>`); console.log(ziel);
}
