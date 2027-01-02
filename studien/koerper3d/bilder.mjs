// node studien/koerper3d/bilder.mjs    die zwölf freigegebenen Einzelbilder (sechs Motive, zwei Varianten), halbe Auflösung, kein Ton, kein Video.
// Harte Grenze: jede begonnene Berechnung zählt und steht im Protokoll, auch eine gescheiterte. Nach zwölf ist Schluss. Vorhandene Bilder werden nie überschrieben.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const TMP = path.resolve("..", "tmp"), ZIEL = path.join(TMP, "koerper3d_bilder"), LOG = path.join(ZIEL, "messung.json"), MAX = 12; process.env.TMPDIR = TMP + "/"; fs.mkdirSync(ZIEL, { recursive: true });
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : [], sichern = () => fs.writeFileSync(LOG, JSON.stringify(log, null, 1));
// abwechselnd k-r, r-k: keine Variante bekommt immer den warmen Browser
const alle = [1, 2, 3, 4, 5, 6].flatMap((n) => (n % 2 ? ["k", "r"] : ["r", "k"]).map((v) => [v, n])), offen = alle.filter(([v, n]) => !fs.existsSync(`${ZIEL}/${v}${n}.png`));
const frei = fs.statfsSync(TMP), gb = (frei.bavail * frei.bsize) / 1e9; console.log("frei", gb.toFixed(1), "GB, schon berechnet", log.length, "offen", offen.length); if (!offen.length) process.exit(0); if (gb < 1) throw new Error("zu wenig Speicher frei");
const { bundle } = await import("@remotion/bundler"), { renderStill, selectComposition, openBrowser } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.resolve("studien/koerper3d/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-koerper3d") });
const ram = () => { const P = execFileSync("ps", ["-axo", "pid=,ppid=,rss="], { encoding: "utf8" }).trim().split("\n").map((l) => l.trim().split(/\s+/).map(Number)), mein = new Set([process.pid]); for (let i = 0; i < 6; i++) for (const [p, q] of P) if (mein.has(q)) mein.add(p); mein.delete(process.pid); return Math.round(P.filter(([p]) => mein.has(p)).reduce((s, x) => s + x[2], 0) / 1024); };
const nur = process.argv[2]; for (const [v, n] of offen) { if (nur && `${v}${n}` !== nur) continue; if (log.length >= MAX) throw new Error("Grenze von zwölf Berechnungen erreicht");
  // eigener Browser je Bild: Zeit und Speicher sind so je Variante vergleichbar
  const puppeteerInstance = await openBrowser("chrome", { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" } }), meld = []; let spitze = 0; const uhr = setInterval(() => { spitze = Math.max(spitze, ram()); }, 250);
  const e = { variante: v, motiv: n, fertig: false }; try { const composition = await selectComposition({ serveUrl, id: v, puppeteerInstance }); log.push(e); sichern(); const t = Date.now();
    await renderStill({ composition, serveUrl, frame: (n - 1) * 20 + 10, scale: 0.5, output: `${ZIEL}/${v}${n}.png`, imageFormat: "png", timeoutInMilliseconds: 90000, puppeteerInstance, onBrowserLog: (l) => { if (/error|warn/.test(l.type) && !/favicon/.test(l.text)) meld.push(l.text.slice(0, 400)); } }); Object.assign(e, { fertig: true, sekunden: (Date.now() - t) / 1000 });
  } finally { clearInterval(uhr); e.ram_mb = spitze; e.meldungen = [...new Set(meld)]; sichern(); await puppeteerInstance.close({ silent: true }); } console.log(JSON.stringify(e)); }
