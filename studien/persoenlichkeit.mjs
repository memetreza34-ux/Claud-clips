// Vier Menschen, dieselben vier Augenblicke, jeder auf seine Art. Gezeichnet mit der Engine, kein Render:  node studien/persoenlichkeit.mjs <ziel.svg>
import { readFileSync, writeFileSync } from "node:fs";
import { SvgFlaeche } from "../scripts/figurenblatt.mjs";
import { laden } from "../scripts/ts_bundle.mjs";
import { ansicht } from "../scripts/rundum.mjs";
const M = await laden(`export * as A from "./src/sets/auftritt.ts"; export * from "./src/lib/figur.ts"; export { alsE } from "./src/lib/figur_e.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export * as THREE from "three";`);
const leute = JSON.parse(readFileSync("projects/variante_e/shots.json", "utf8")).people, H = (x, y, griff = "locker", finger = 90, mehr = {}) => ({ zu: [x, y], griff, finger, hinten: false, ...mehr }), K = (dreh, nick, neig, vor = 0, hoch = 0) => ({ dreh, nick, neig, vor, hoch });
const WER = {
  robert: ["Robert: neugierig, konzentriert", -14, [
    { miene: "neugierig", blick: [0.6, -0.3], kopf: K(18, -4, 7, 4), links: H(196, 650), rechts: H(352, 438, "spitz", -100) },
    { miene: "ueberrascht", blick: [0.7, 0.3], neige: 10, kopf: K(26, 4, 8, 12, 4), links: H(178, 610, "offen", 200), rechts: H(440, 560, "offen", -20) },
    { miene: "konzentriert", blick: [0.3, 0.7], neige: 5, kopf: K(14, 14, -6, 6), links: H(330, 590, "flach", 10), rechts: H(338, 452, "spitz", -100) },
    { miene: "neugierig", blick: [0.5, 0.95], neige: 24, rund: 14, schub: -14, kopf: K(28, 18, 10, 14), links: H(210, 690), rechts: H(420, 690) }]],
  kommissar: ["Kommissar: skeptisch, kontrolliert", -14, [
    { miene: "ruhig", blick: [0.3, 0], kopf: K(8, 2, 0), links: { zu: [270, 620], hinten: true }, rechts: { zu: [330, 620], hinten: true } },
    { miene: "skeptisch", blick: [0.7, 0.2], neige: -3, kopf: K(22, 2, 0, -3), links: { zu: [270, 620], hinten: true }, rechts: { zu: [330, 620], hinten: true } },
    { miene: "misstrauisch", blick: [0.75, 0.1], neige: -4, kopf: K(-8, 5, 5), links: H(328, 548, "flach", 10), rechts: H(272, 580, "flach", 170) },
    { miene: "skeptisch", blick: [0.35, 0.95], neige: 7, kopf: K(20, 15, 0, 5), links: { zu: [270, 620], hinten: true }, rechts: H(346, 470, "spitz", -110) }]],
  filialleiter: ["Filialleiter: nervös, unsicher", -14, [
    { miene: "verlegen", blick: [-0.6, 0.2], schulter: 9, kopf: K(10, 6, -5, 2, -4), links: H(288, 585, "locker", 20), rechts: H(312, 598, "locker", 160) },
    { miene: "aengstlich", blick: [0.7, 0.2], neige: -11, schulter: 18, schub: -10, kopf: K(20, 2, -9, -8, -8), links: H(262, 470, "locker", -60), rechts: H(338, 474, "locker", 240) },
    { miene: "aengstlich", blick: [0.8, 0.1], schulter: 12, kopf: K(-20, 8, -8, 0, -6), links: H(292, 500, "spitz", -80), rechts: H(404, 640, "offen", 60) },
    { miene: "aengstlich", blick: [0.4, 0.95], neige: 10, schub: -24, schulter: 15, kopf: K(20, 12, -9, 2, -8), links: H(240, 610, "offen", 120), rechts: H(366, 590, "offen", -60) }]],
  langer: ["Polizist: impulsiv", -14, [
    { miene: "vorfreude", blick: [0.5, 0], neige: 4, kopf: K(16, -2, 3, 5), links: H(190, 590, "henkel", 60), rechts: H(412, 590, "henkel", 120) },
    { miene: "schreck", blick: [0.6, 0.3], neige: -12, schub: -14, kopf: K(20, -3, -6, -6, 5), links: H(128, 410, "offen", 235), rechts: H(470, 385, "offen", -55), fuesse: [{ x: 222, zeh: -1 }, { x: 372, zeh: 1, hoch: 34 }] },
    { miene: "veraergert", blick: [0.75, 0], neige: 9, kopf: K(24, 3, 5, 12), links: H(188, 626, "henkel", 60), rechts: H(486, 500, "zeig", -8) },
    { miene: "erstaunt", blick: [0.5, 0.95], neige: 30, rund: 8, schub: -18, kopf: K(28, 16, -8, 14), links: H(160, 560, "offen", 200), rechts: H(470, 690, "zeig", 60) }]],
};
const B = 640, Z = 1130, aus = [], T = ["in Ruhe", "Überraschung", "etwas stimmt nicht", "Was ist da unten?"]; let y = 0;
for (const [n, [titel, grad, L]] of Object.entries(WER)) { const o = M.alsE(leute[n]); L.forEach((h0, x) => {
  const h = structuredClone(ansicht(M, { who: n, at: "platz", richtung: 0, haltung: h0 }, { [n]: o }, grad)), g = new SvgFlaeche(); M.zeichneFigur(new M.Pen(g), o, h, "alles", { seed: 11 });
  aus.push(`<svg x="${x * B}" y="${y}" width="${B}" height="${Z}" viewBox="-20 -120 640 1130"><rect x="-20" y="-120" width="640" height="1130" fill="${x % 2 ? "#dfe3df" : "#e9e6dc"}"/><ellipse cx="300" cy="986" rx="150" ry="11" fill="#241726" opacity=".16"/>${g.svg()}<text x="0" y="-74" font-size="34" font-family="Helvetica" font-weight="bold" fill="#241726">${x ? "" : titel}</text><text x="0" y="-32" font-size="30" font-family="Helvetica" fill="#241726">${T[x]}</text></svg>`);
}); y += Z; }
const Q = Math.max(y, 4 * B); writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" width="${Q / 4}" height="${Q / 4}" viewBox="0 0 ${Q} ${Q}">${aus.join("")}</svg>`); console.log(4 * B, y);
