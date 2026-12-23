// node mikrotest/pokal/ton.mjs   legt public/pokaltest.wav an. Zeiten kommen aus shots.json: Schritte vom Aufsetzen der Füße, der Rest von den Ereignissen
import { execFileSync } from "node:child_process"; import fs from "node:fs";
import { buehneVon } from "../../scripts/bewegungsbogen.mjs";
const Y = await buehneVon("mikrotest/pokal/shots.json"), E = JSON.parse(fs.readFileSync("mikrotest/pokal/shots.json", "utf8")).ereignisse, wann = (n) => { const a = E[n].ab; return a.bild ?? wann(a.nach) + (a.plus ?? 0); };
const schritte = []; let vor = [];
for (let f = 0; f < Y.ende; f++) { const S = Y.stand(f).figuren.find((x) => x.K.c.who === "moderator").K; S.fuesse.forEach((b, i) => { if (b.steht && vor[i] === false) schritte.push([f, S.pos[0]]); vor[i] = b.steht; }); }
execFileSync(process.env.PYTHON ?? "python3", ["mikrotest/pokal/ton.py", JSON.stringify({ ENDE: Y.ende, schritte, ...Object.fromEntries(Object.keys(E).map((k) => [k, wann(k)])) })], { stdio: "inherit" });
