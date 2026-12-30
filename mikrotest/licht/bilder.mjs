// node mikrotest/licht/bilder.mjs    nur die zwei von Arman freigegebenen Lichtbilder, 1080 x 1920, stumm. Vorhandene werden nie überschrieben
import fs from "node:fs"; import path from "node:path";
const FREI = [["kueche_tag", 225, "tag"], ["kueche_nacht_lampe", 225, "nacht"]], ZIEL = "out/licht", TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/";
fs.mkdirSync(ZIEL, { recursive: true }); const offen = FREI.map(([n, f, id]) => [f, `${ZIEL}/${n}.png`, id]).filter(([, z]) => !fs.existsSync(z)); if (!offen.length) { console.log("Das Bild liegt schon da"); process.exit(0); }
const { bundle } = await import("@remotion/bundler"), { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.resolve("mikrotest/licht/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-licht") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" } });
const onBrowserLog = (l) => /error|warn/.test(l.type) && !/favicon/.test(l.text) && console.log(`[${l.type}]`, l.text.slice(0, 600));
try {
  for (const [frame, output, id] of offen) { const t = Date.now(), composition = await selectComposition({ serveUrl, id, puppeteerInstance }); await renderStill({ composition, serveUrl, frame, output, imageFormat: "png", timeoutInMilliseconds: 90000, puppeteerInstance, onBrowserLog }); console.log(output, (Date.now() - t) / 1000, "s"); }
} finally { await puppeteerInstance.close({ silent: true }); }
