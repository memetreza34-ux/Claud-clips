// node mikrotest/labor/bilder.mjs    rendert nur die von Arman freigegebenen Standbilder (V3: nur Bild 260), 1080 x 1920, stumm. Vorhandene werden nie überschrieben
import fs from "node:fs"; import path from "node:path";
const FREI = [260], ZIEL = "out/labor", TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/";
fs.mkdirSync(ZIEL, { recursive: true }); const offen = FREI.map((f) => [f, `${ZIEL}/labor_${f}_v3.png`]).filter(([, z]) => !fs.existsSync(z)); if (!offen.length) { console.log("Das Bild liegt schon da"); process.exit(0); }
const { bundle } = await import("@remotion/bundler"), { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.resolve("mikrotest/labor/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-labor") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" } });
try { const composition = await selectComposition({ serveUrl, id: "P", puppeteerInstance });
  for (const [frame, output] of offen) { await renderStill({ composition, serveUrl, frame, output, imageFormat: "png", timeoutInMilliseconds: 90000, puppeteerInstance, onBrowserLog: (l) => /error|warn/.test(l.type) && !/favicon/.test(l.text) && console.log(`[${l.type}]`, l.text.slice(0, 600)) }); console.log(output); }
} finally { await puppeteerInstance.close({ silent: true }); }
