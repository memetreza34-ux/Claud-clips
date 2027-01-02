// node studien/koerper3d/shader.mjs    prüft in Chrome, ob alle Shader übersetzen. Es entsteht kein Bild
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { build } from "esbuild";
const dir = path.resolve("../tmp/shader3d"); fs.mkdirSync(dir, { recursive: true }); const r = await build({ entryPoints: ["studien/koerper3d/shader.tsx"], bundle: true, write: false, format: "iife" });
fs.writeFileSync(`${dir}/x.html`, `<body><script>${r.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>`);
const o = execFileSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--use-angle=metal", `--user-data-dir=${dir}/profil`, "--virtual-time-budget=5000", "--dump-dom", `file://${dir}/x.html`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60000 }), m = /ERGEBNIS ([^<]*)/.exec(o); console.log(m?.[1] ?? "kein Ergebnis"); if (!m || /FEHLER/.test(m[1])) process.exit(1);
