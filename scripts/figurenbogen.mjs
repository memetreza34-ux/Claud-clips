// Figurenbogen: jede Person in zehn Situationen, gezeichnet mit der echten Routine, ohne Render (docs/FIGUREN.md 13).
//   node scripts/figurenbogen.mjs <shots.json> <ziel.svg> <figur,figur,…> [C|D, sonst D]
import { readFileSync, writeFileSync } from "node:fs";
import { SvgFlaeche } from "./figurenblatt.mjs";
import { laden } from "./ts_bundle.mjs";
import { ansicht } from "./rundum.mjs";
import { reaktion } from "./gefuehle.mjs";
const [, , datei, ziel, wer, stil = "D"] = process.argv, W = 600, H = 1090;
const M = await laden(`export * as A from "./src/sets/auftritt.ts"; export * from "./src/lib/figur.ts"; export { alsD } from "./src/lib/figur_d.ts"; export { alsE } from "./src/lib/figur_e.ts"; export { spieleReaktionen } from "./src/sets/clip.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { CAST } from "./src/sets/place.ts"; export * as THREE from "three";`);
const alle = JSON.parse(readFileSync(datei, "utf8")).people, aus = [], namen = wer.split(",");
const tasse = `<g stroke="#241726" stroke-width="9" stroke-linejoin="round"><path d="M0 -42h66v76q0 14 -14 14h-38q-14 0 -14 -14z" fill="#e8543f"/><path d="M0 -24q-40 0 -40 28t40 28" fill="none" stroke-width="20"/><path d="M0 -24q-40 0 -40 28t40 28" fill="none" stroke="#e8543f" stroke-width="7"/></g>`;
namen.forEach((n, y) => {
  const o = stil === "D" ? M.alsD(alle[n]) : stil === "E" ? M.alsE(alle[n]) : { ...alle[n], stil }, leute = { [n]: o }, steh = (grad, haltung = {}, at = "platz", f = 0) => ansicht(M, { who: n, at, richtung: 0, bewegung: "natuerlich", haltung }, leute, grad, 1.2, f);
  const gang = () => { const h = structuredClone(steh(-62)); h.becken = [6, 8]; h.beuge = 6; h.fuesse = [{ x: 405, zeh: 1, ferse: -14 }, { x: 205, zeh: 1, ferse: 34, hoch: 6 }]; h.links = { ...h.links, zu: [205, 640], finger: 110, hinten: false }; h.rechts = { ...h.rechts, zu: [430, 600], finger: 50, hinten: true }; return h; };
  const greift = () => { const h = structuredClone(steh(28)); h.rechts = { ...h.rechts, zu: [468, 505], griff: "henkel", finger: 0, hinten: false }; h.kopf = { ...h.kopf, dreh: 30, nick: 8 }; h.blick = [0.6, 0.5]; h.miene = { ...M.MIENEN.neugierig }; return h; };
  const P = [["neutral", () => steh(12)], ["überrascht", () => reaktion(M, o, "ueberrascht", 34)], ["erschrocken", () => reaktion(M, o, "erschrickt", 34)], ["lachend", () => reaktion(M, o, "freut_sich", 34)], ["skeptisch", () => reaktion(M, o, "misstraut", 34)], ["gehend", gang], ["sitzend", () => steh(32, { sitz: 1 }, "stuhl")], ["greift", greift, true], ["Profil", () => steh(-90)], ["Rücken", () => steh(180)]];
  P.forEach(([t, f, ding], x) => { const h = f(), mal = (lage, opts = {}) => { const g = new SvgFlaeche(); M.zeichneFigur(new M.Pen(g), o, h, lage, { seed: 11, ...opts }); return g.svg(); };
    const fig = ding ? mal("koerper", { lagen: ["rechts"] }) + mal("arm_rechts") + `<g transform="translate(${h.rechts.zu[0] + 22} ${h.rechts.zu[1] - 4})">${tasse}</g>` + mal("finger_rechts") : mal("alles"), stuhl = t === "sitzend" ? `<path d="M170 ${h.becken[1] + 660}h260v34h-260z" fill="#7d5a3c" stroke="#241726" stroke-width="9"/>` : "";
    aus.push(`<svg x="${(x % 10) * W}" y="${y * H}" width="${W}" height="${H}" viewBox="0 ${t === "sitzend" ? -40 : -90} 600 1090"><rect y="-90" width="600" height="1190" fill="${["#7f9ea6", "#8ba8ae"][(x + y) % 2]}"/><rect y="930" width="600" height="170" fill="#5f7b84"/>${stuhl}${fig}${y ? "" : `<text x="24" y="${t === "sitzend" ? 12 : -38}" font-size="44" font-family="Helvetica" font-weight="bold" fill="#241726">${t}</text>`}</svg>`); });
});
const B = 10 * W, S = Math.max(B, namen.length * H); writeFileSync(ziel, `<svg xmlns="http://www.w3.org/2000/svg" width="${S / 2}" height="${S / 2}" viewBox="0 0 ${S} ${S}">${aus.join("")}</svg>`); console.log(ziel, B, namen.length * H);
