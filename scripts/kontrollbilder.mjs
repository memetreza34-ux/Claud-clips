// node scripts/kontrollbilder.mjs <name> [a,b,…]   rendert die freigegebenen Kontrollbilder eines Clips, 1080 × 1920, je Aufruf ein Bild pro Buchstabe.
// Vorhandene Bilder werden nie überschrieben: neue Fassung = nächste Nummer. Was schon gerendert wurde, steht in out/<name>/zaehler.json
import fs from "node:fs"; import path from "node:path";
const [, , name, wahl = "a,b,c,d", bild = "40"] = process.argv, ZIEL = `out/${name}`, TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/"; fs.mkdirSync(ZIEL, { recursive: true });
fs.mkdirSync(path.join(TMP, "leer"), { recursive: true }); // ohne public/: diese Orte brauchen keine Dateien daraus
const Z = `${ZIEL}/zaehler.json`, zaehler = fs.existsSync(Z) ? JSON.parse(fs.readFileSync(Z, "utf8")) : {};
const { bundle } = await import("@remotion/bundler"), { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.resolve(`src/videos/${name}/kontrolle.tsx`), publicDir: path.join(TMP, "leer"), outDir: path.join(TMP, "bundle-kontrolle") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" } });
const onBrowserLog = (l) => /error|warn/.test(l.type) && !/favicon|404|Failed to load/.test(l.text) && console.log(`[${l.type}]`, l.text.slice(0, 500));
try {
  for (const id of wahl.split(",")) { const t = Date.now(), n = (zaehler[id] ?? 0) + 1, output = `${ZIEL}/${id}${n}.png`; if (fs.existsSync(output)) throw new Error(`${output} gibt es schon`); const composition = await selectComposition({ serveUrl, id, puppeteerInstance }); await renderStill({ composition, serveUrl, frame: +bild, output, imageFormat: "png", timeoutInMilliseconds: 90000, puppeteerInstance, onBrowserLog }); zaehler[id] = n; fs.writeFileSync(Z, JSON.stringify(zaehler)); console.log(output, (Date.now() - t) / 1000, "s"); }
} finally { await puppeteerInstance.close({ silent: true }); }
