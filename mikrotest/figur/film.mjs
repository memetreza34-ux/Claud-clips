// node mikrotest/figur/film.mjs   der eine freigegebene A/B-Vergleich, 1080 x 1920, stumm: oben vorher, unten nachher
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const { abnahme, bereit } = await import("../../scripts/renderpruefung.mjs"), ZIEL = "out/figur/bewegung_ab.mp4", TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/";
if (fs.existsSync(ZIEL)) { console.error(`${ZIEL} gibt es schon, vorhandene Videos bleiben erhalten`); process.exit(1); }
const vorab = bereit(); if (vorab.grund) { console.error(`Kein Render: ${vorab.grund}\n${vorab.text}`); process.exit(1); } fs.mkdirSync("out/figur", { recursive: true });
const { bundle } = await import("@remotion/bundler"), { renderMedia, selectComposition } = await import("@remotion/renderer"), t = Date.now(), teil = (id) => path.join(TMP, `figur_${id}.mp4`);
const o = { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" }, serveUrl: await bundle({ entryPoint: path.resolve("mikrotest/figur/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-figur") }) }; let n = 0;
// Hälften einzeln prüfen: Übereinander zeigen sie zweimal denselben Raum, das hält die Kachelprüfung für einen Fehler (Fehlalarm beim ersten Lauf)
for (const id of ["A", "B"]) { const composition = await selectComposition({ ...o, id }), roh = path.join(TMP, `figur_${id}.ungeprueft.mp4`); for (const z of [roh, teil(id)]) fs.rmSync(z, { force: true });
  await renderMedia({ ...o, composition, codec: "h264", crf: 12, pixelFormat: "yuv420p", muted: true, concurrency: 1, timeoutInMilliseconds: 120000, outputLocation: roh, onBrowserLog: (l) => l.type === "error" && !/404|favicon/.test(l.text) && console.log("[error]", l.text.slice(0, 300)) });
  const r = abnahme(roh, teil(id), composition.durationInFrames); console.log(id, Math.round((Date.now() - t) / 1000), "s", r.text); if (r.grund) { console.error(`NICHT BESTANDEN: ${r.grund}. Datei: ${r.datei}`); process.exit(1); } }
execFileSync("ffmpeg", ["-v", "error", "-i", teil("A"), "-i", teil("B"), "-filter_complex", "vstack=2", "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", ZIEL]); console.log(ZIEL);
