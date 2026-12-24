// node mikrotest/film.mjs   genau dieser eine Bewegungstest als MP4 in out/mikrotest/
import fs from "node:fs"; import path from "node:path";
const { abnahme, bereit } = await import("../scripts/renderpruefung.mjs"), ZIEL = process.env.ZIEL ?? "out/mikrotest/tasse_bewegung.mp4", ROH = ZIEL.replace(/(\.\w+)$/, ".ungeprueft$1");
for (const z of [ZIEL, ROH]) if (fs.existsSync(z)) { console.error(`${z} gibt es schon, vorhandene Videos bleiben erhalten`); process.exit(1); }
const vorab = bereit(); if (vorab.grund) { console.error(`Kein Render, die Bildprüfung kann nicht laufen (${vorab.grund})\n${vorab.text}`); process.exit(1); }
const TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/"; fs.mkdirSync("out/mikrotest", { recursive: true });
const { bundle } = await import("@remotion/bundler"), { renderMedia, selectComposition } = await import("@remotion/renderer"), t = Date.now();
const o = { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" }, serveUrl: await bundle({ entryPoint: path.resolve(process.env.EINSTIEG ?? "mikrotest/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-film") }) };
const composition = await selectComposition({ ...o, id: "P" });
await renderMedia({ ...o, composition, codec: "h264", crf: 16, pixelFormat: "yuv420p", audioCodec: "aac", concurrency: 1, timeoutInMilliseconds: 120000, outputLocation: ROH, onBrowserLog: (l) => l.type === "error" && !/404|favicon/.test(l.text) && console.log("[error]", l.text.slice(0, 300)) });
console.log(`${composition.width}x${composition.height}, ${composition.durationInFrames} Bilder, ${Math.round((Date.now() - t) / 1000)} s`);
// Der erste Pokal-Test hatte 16 zerstörte Bilder (wiederholte Browserkachel, Ursache nicht bewiesen). Seitdem ein Tab statt drei und immer diese Abnahme
const r = abnahme(ROH, ZIEL, composition.durationInFrames); console.log(r.text); console.log(r.grund ? `NICHT BESTANDEN: ${r.grund}. Datei: ${r.datei}` : `Kachelprüfung bestanden: ${r.datei}`); if (r.grund) process.exitCode = 1;
