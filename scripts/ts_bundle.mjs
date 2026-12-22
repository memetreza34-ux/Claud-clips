// Lädt TypeScript des Projekts in Node, ohne Browser und ohne Render (gebündelt mit dem vorhandenen esbuild, nur im Speicher).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MEDIEN = Object.fromEntries([".wav", ".mp3", ".png", ".jpg", ".glb", ".gltf", ".hdr", ".ttf"].map((e) => [e, "empty"]));

/** Zeichenflächen-Ersatz: manche Module legen beim Laden Canvas-Texturen an. Gezeichnet wird nichts. */
export const ohneBrowser = () => {
  if (globalThis.document) return;
  globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
  const nichts = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nichts), apply: () => nichts, set: () => true });
  globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => nichts, addEventListener() {} }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
};

/** `code`: Einstieg als TypeScript, Pfade ab Projektordner. `ref`: Dateien unter src/ aus diesem Git-Stand statt von der Platte.
 *  `ersatz`: { "src/lib/timing.ts": "<Quelltext>" } tauscht einzelne Dateien aus. */
export const laden = async (code, { ref, ersatz = {} } = {}) => {
  ohneBrowser();
  const quelle = {
    name: "quelle", setup(b) {
      b.onLoad({ filter: /\.(tsx?|json)$/ }, (a) => {
        const rel = path.relative(ROOT, a.path), loader = path.extname(a.path).slice(1);
        if (rel in ersatz) return { contents: ersatz[rel], loader, resolveDir: path.dirname(a.path) };
        if (ref && rel.startsWith("src/")) return { contents: ausGit(ref, rel), loader, resolveDir: path.dirname(a.path) };
      });
    },
  };
  const r = await build({ stdin: { contents: code, resolveDir: ROOT, loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node",
    jsx: "automatic", loader: MEDIEN, logLevel: "silent", plugins: [quelle], define: { "process.env.NODE_ENV": '"development"' },
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(' + JSON.stringify(path.join(ROOT, "package.json")) + ");" } });
  return import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
};

export const ausGit = (ref, rel) => execFileSync("git", ["show", `${ref}:${rel}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
export const json = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));
