// [EINSTIEG=mikrotest/pokal/index.tsx] node mikrotest/bogen.mjs <ziel.jpg> <skala> <bild,bild,…|von-bis/schritt> [spalten]   Einzelbilder als Bogen, stumm
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/";
const { bundle } = await import("@remotion/bundler"), { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer"), [, , ziel, skala, wahl, spalten = "6"] = process.argv;
const bilder = wahl.split(",").flatMap((w) => { const m = w.match(/^(\d+)-(\d+)\/(\d+)$/); return m ? Array.from({ length: Math.floor((m[2] - m[1]) / m[3]) + 1 }, (_, i) => +m[1] + i * m[3]) : [+w]; });
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.EINSTIEG ?? "mikrotest/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-mikro" + (process.env.EINSTIEG ? "-2" : "")) }), browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions = { gl: "angle" };
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions }), composition = await selectComposition({ serveUrl, id: "P", puppeteerInstance }), D = fs.mkdtempSync(path.join(TMP, "bogen-"));
await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < bilder.length; i += 3) await renderStill({ composition, serveUrl, frame: bilder[i], output: path.join(D, `${String(i).padStart(3, "0")}.jpeg`), imageFormat: "jpeg", timeoutInMilliseconds: 90000, scale: +skala, puppeteerInstance, onBrowserLog: (l) => l.type === "error" && !/404|favicon/.test(l.text) && console.log("[error]", l.text.slice(0, 400)) }); }));
await puppeteerInstance.close({ silent: true });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(D, "%03d.jpeg"), "-vf", `tile=${spalten}x${Math.ceil(bilder.length / spalten)}`, "-frames:v", "1", ziel]); fs.rmSync(D, { recursive: true }); console.log(bilder.join(" "));
