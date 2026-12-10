// usage: node scripts/blender/cards.mjs <CompositionId> <outDir> <name,name,...>
// Renders each frame of a card composition (one character per frame) as a transparent PNG <outDir>/<name>.png,
// for the Blender sets. Uses the bundle cache of scripts/stills.mjs (../tmp/bundle-bare).
import fs from "node:fs";
import path from "node:path";
const TMP = process.env.CLIPS_TMP || path.resolve("..", "tmp");
fs.mkdirSync(TMP, { recursive: true }); process.env.TMPDIR = TMP + "/";
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [id, outDir, names] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const empty = path.join(TMP, "nopublic"); fs.mkdirSync(empty, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: empty, outDir: path.join(TMP, "bundle-cards") });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
fs.mkdirSync(outDir, { recursive: true });
for (const [f, name] of names.split(",").entries()) {
  await renderStill({ composition, serveUrl, frame: f, output: path.join(outDir, `${name}.png`), imageFormat: "png", browserExecutable });
  console.log("card", name);
}
