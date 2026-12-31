// usage: node scripts/library_md.mjs
// Writes src/sets/LIBRARY.md from the set library (src/sets/index.ts): every place with its angles, marks and boards,
// so a new clip's shots.json is written from this one short file instead of reading set code. Run after changing a place.
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const TMP = process.env.CLIPS_TMP || path.resolve("..", "tmp");
fs.mkdirSync(TMP, { recursive: true });
const out = path.join(TMP, "library_md.mjs");
await build({ entryPoints: ["src/sets/index.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error",
  loader: { ".wav": "empty", ".png": "empty", ".jpg": "empty", ".glb": "empty" } });
// the place files paint canvases at import time; a no-op stand-in is enough to read their tables
const noop = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : noop), apply: () => noop, construct: () => noop });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => noop, style: {} }) };
const { LIBRARY } = await import(out + "?" + Date.now());

const src = (f) => fs.readFileSync(f, "utf8");
/** eigene Datei, sonst teilen sich mehrere Orte eine (tische.ts) */
const datei = (key) => (fs.existsSync(`src/sets/${key}.ts`) ? `src/sets/${key}.ts` : "src/sets/tische.ts");
const boards = (key) => [...src(datei(key)).matchAll(/w\.board\("([^"]+)"[^"]*"([^"]*)"/g)].map((m) => `${m[1]} (sonst "${m[2]}")`);
const castNames = [...src("src/sets/place.ts").matchAll(/^  ([a-z]+): \{ \.\.\.base/gm)].map((m) => m[1]);

let md = `# Set-Bibliothek

Erzeugt von \`node scripts/library_md.mjs\` aus \`src/sets/\`. Nicht von Hand ändern.

Ein Clip schreibt nur \`projects/<name>/shots.json\`. Pro Shot:
- \`place\`: ein Ort unten
- \`kamera\`: Schritte, der erste nennt den Winkel: \`[{"von": "winkel"}, {"vor": 0.3}]\`. Alles dazu in \`docs/REGIE.md\`
  (alte Pläne ohne \`"fassung": 2\`: \`cam\`, \`punch\`, \`kick\`)
- \`word\` und Effekte: ein Wort der Einstellung oder \`"@ereignis"\`
- \`cast\`: \`{"who": Person, "at": Marke, "expr", "arms": [links, rechts], "look", "facing", "hold", "on": [{"word", "expr", "arms", "walk": Marke, "hold"}]}\`
- \`crowd\`: Anzahl Passanten (nur Orte mit Menge)
- \`text\`: \`{"tafel": "..."}\` für die Schrift-Flächen des Orts, \`\\n\` = neue Zeile

Personen: ${castNames.join(", ")}. Eigene Personen unter \`"people"\` oben in shots.json anlegen.
Gesichter (\`expr\`): neutral, stern, grin, laugh, smile, smile_closed, nervous, shock, relief, dazed, pained, whistle.
Arme: hang, point, up, wave, hip, belly, temple, lift, reach, cross, cheek, thumb.
In der Hand (\`hold\`, rechte Hand, \`""\` = weglegen): clipboard, mug, paper, phone, book, wrench, toast.
Eigene Person (\`"people"\`): \`{"jacket", "pants", "boots", "skin", "hat", "hair", "cap", "coat", "glasses", "beard", "moustache", "tie", "belt", "dress", "build", "hold"}\` (Farben als #hex).
Hüte (\`hat\`): hair, bald, cap, beanie, fedora, hardhat, tophat, bonnet (Farbe in \`hair\` bzw. \`cap\`). Körper (\`build\`): adult, thin, round, stout, kid.
Fehler (unbekannter Winkel, Marke, Person oder Wort) stoppen das Rendern mit einer klaren Liste.
`;
for (const [key, p] of Object.entries(LIBRARY)) {
  md += `\n## ${key}\n${p.about}\n\n**Winkel**\n`;
  for (const [n, a] of Object.entries(p.angles)) md += `- \`${n}\`: ${a.note}\n`;
  md += `\n**Marken**\n`;
  for (const [n, m] of Object.entries(p.marks)) md += `- \`${n}\`: ${m.note}\n`;
  const b = boards(key);
  if (b.length) md += `\n**Schrift-Flächen**: ${b.join(", ")}\n`;
  if (p.effects) md += `\n**Effekte** (\`"fx": {"name": "Wort"}\`, "" = ab Shot-Start)\n` + Object.entries(p.effects).map(([n, d]) => `- \`${n}\`: ${d}\n`).join("");
  if (p.crowd) md += `\n**Menge**: ja (\`"crowd": 6-16\`)\n`;
}
fs.writeFileSync("src/sets/LIBRARY.md", md);
console.log(`src/sets/LIBRARY.md: ${Object.keys(LIBRARY).length} Orte`);
