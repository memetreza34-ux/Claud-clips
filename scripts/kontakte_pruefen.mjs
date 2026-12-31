// Prüft an jedem Bild eines Plans, ob Hände ihr Ziel erreichen: Ist ein Ziel im Raum zu weit weg, bleibt die gezeichnete Hand davor stehen.
//   node scripts/kontakte_pruefen.mjs <name>
import { buehneVon } from "./bewegungsbogen.mjs";
const X = await buehneVon(`projects/${process.argv[2]}/shots.json`), L = new Map(), WEIT = 14; let n = 0;
for (const sh of X.M.SHOTS) for (let f = sh.a; f < sh.b; f++) for (const { K, h } of X.stand(f).figuren) {
  const g = X.M.gelenke(h, 7); for (const s of ["links", "rechts"]) { n++; const d = Math.hypot(g[s].h[0] - h[s].zu[0], g[s].h[1] - h[s].zu[1]); if (d > WEIT) { const k = `${sh.id} ${K.wer} ${s}`, e = L.get(k) ?? { a: f, b: f, max: 0 }; e.b = f; e.max = Math.max(e.max, d); L.set(k, e); } } }
for (const [k, e] of L) console.log(`HINWEIS Einstellung ${k}: Hand bleibt bis ${Math.round(e.max)} Zeichenpunkte vor dem Ziel, Bild ${e.a}-${e.b}`); console.log(`${n} Handstellungen geprüft, ${L.size} Hinweise`);
