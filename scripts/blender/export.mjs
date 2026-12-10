// usage: node scripts/blender/export.mjs <ExportCompositionId> <outDir> <shot,shot,...>
// Blender pipeline, step 1: runs the clip's sets in Chrome (src/lib/BlenderExport.tsx) and writes
//   <outDir>/shots.json   per shot: frames with camera matrix, fov, focus point and cards (matrix, drawing key, kind)
//   <outDir>/cards/<n>.png one PNG per distinct drawing; shots.json maps drawing keys to these files
import fs from "node:fs";
import path from "node:path";
const TMP = process.env.CLIPS_TMP || path.resolve("..", "tmp");
fs.mkdirSync(TMP, { recursive: true }); process.env.TMPDIR = TMP + "/";
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [id, outDir, shotList] = process.argv.slice(2);
const only = shotList.split(",").map(Number);
const browserExecutable = process.env.BROWSER || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const empty = path.join(TMP, "nopublic"); fs.mkdirSync(empty, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: empty, outDir: path.join(TMP, "bundle-blx") });
const inputProps = { only };
const composition = await selectComposition({ serveUrl, id, browserExecutable, inputProps });
fs.mkdirSync(path.join(outDir, "cards"), { recursive: true });

const shots = [], parts = new Map(), files = {};
let cur = null, done = false;
const onBrowserLog = (l) => {
  if (!l.text.startsWith("BLX ")) { if (l.type === "error") console.log("[browser]", l.text.slice(0, 300)); return; }
  const o = JSON.parse(l.text.slice(4));
  if (o.t === "shot") { cur = { ...o, frames: [] }; delete cur.t; shots.push(cur); }
  else if (o.t === "frame") { delete o.t; cur.frames.push(o); }
  else if (o.t === "png") {
    const list = parts.get(o.key) ?? new Array(o.n); list[o.i] = o.d; parts.set(o.key, list);
    if (list.filter((x) => x !== undefined).length === o.n) {
      const name = `${Object.keys(files).length}.png`;
      fs.writeFileSync(path.join(outDir, "cards", name), Buffer.from(list.join("").split(",")[1], "base64"));
      files[o.key] = name; parts.delete(o.key);
    }
  } else if (o.t === "done") done = true;
};
await renderStill({ composition, serveUrl, frame: 0, output: path.join(TMP, "blx.png"), browserExecutable, inputProps, onBrowserLog,
  timeoutInMilliseconds: 900000, chromiumOptions: { gl: "angle" } });
if (!done) throw new Error("export did not finish (no 'done' line)");
fs.writeFileSync(path.join(outDir, "shots.json"), JSON.stringify({ files, shots }));
console.log(`exported ${shots.map((s) => `shot ${s.id}: ${s.frames.length} frames`).join(", ")}, ${Object.keys(files).length} drawings`);
