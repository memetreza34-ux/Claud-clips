// node mikrotest/wasser/bilder.mjs    nur die von Arman freigegebenen Standbilder (zuletzt B V2), 1080 x 1920, stumm. Vorhandene werden nie überschrieben
import fs from "node:fs"; import path from "node:path";
const FREI = [["B_flacher_wirbel_v2", 390]], ZIEL = "out/wasser", TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/";
fs.mkdirSync(ZIEL, { recursive: true }); const offen = FREI.map(([n, f]) => [f, `${ZIEL}/${n}.png`]).filter(([, z]) => !fs.existsSync(z)); if (!offen.length) { console.log("Das Bild liegt schon da"); process.exit(0); }
const { bundle } = await import("@remotion/bundler"), { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.resolve("mikrotest/wasser/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-wasser") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" } });
const onBrowserLog = (l) => /error|warn/.test(l.type) && !/favicon/.test(l.text) && console.log(`[${l.type}]`, l.text.slice(0, 600));
try { const composition = await selectComposition({ serveUrl, id: "P", puppeteerInstance });
  for (const [frame, output] of offen) { const t = Date.now(); await renderStill({ composition, serveUrl, frame, output, imageFormat: "png", timeoutInMilliseconds: 90000, puppeteerInstance, onBrowserLog }); console.log(output, (Date.now() - t) / 1000, "s"); }
} finally { await puppeteerInstance.close({ silent: true }); }
