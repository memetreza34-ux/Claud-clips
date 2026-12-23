// node mikrotest/film.mjs   genau dieser eine Bewegungstest als MP4 in out/mikrotest/
import fs from "node:fs"; import path from "node:path";
const TMP = path.resolve("..", "tmp"); process.env.TMPDIR = TMP + "/"; fs.mkdirSync("out/mikrotest", { recursive: true });
const { bundle } = await import("@remotion/bundler"), { renderMedia, selectComposition } = await import("@remotion/renderer"), t = Date.now();
const o = { browserExecutable: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions: { gl: "angle" }, serveUrl: await bundle({ entryPoint: path.resolve("mikrotest/index.tsx"), publicDir: path.resolve("public"), outDir: path.join(TMP, "bundle-film") }) };
const composition = await selectComposition({ ...o, id: "P" });
await renderMedia({ ...o, composition, codec: "h264", crf: 16, pixelFormat: "yuv420p", audioCodec: "aac", concurrency: 3, timeoutInMilliseconds: 120000, outputLocation: "out/mikrotest/tasse_bewegung.mp4", onBrowserLog: (l) => l.type === "error" && !/404|favicon/.test(l.text) && console.log("[error]", l.text.slice(0, 300)) });
console.log(`${composition.width}x${composition.height}, ${composition.durationInFrames} Bilder, ${Math.round((Date.now() - t) / 1000)} s`);
