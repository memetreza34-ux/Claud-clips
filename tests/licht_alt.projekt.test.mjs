// Alte Clips gegen den Stand vor Phase 10a (nur lesen): Licht für Welt und Figuren, Sonne, Himmel, Dunst, je Einstellung an drei Bildern.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, laden } from "../scripts/ts_bundle.mjs";

const BASIS = "cd62b982", da = spawnSync("git", ["cat-file", "-e", `${BASIS}^{commit}`], { cwd: ROOT }).status === 0;
const clips = readdirSync(path.join(ROOT, "src/videos")).filter((n) => existsSync(path.join(ROOT, "src/videos", n, "sets.ts")) || /SETS\b.*OwnSet/.test(readdirSync(path.join(ROOT, "src/videos", n)).filter((f) => f.endsWith("Short.tsx")).map((f) => readFileSync(path.join(ROOT, "src/videos", n, f), "utf8")).join("")));
const bauart = (n) => (existsSync(path.join(ROOT, "src/videos", n, "sets.ts")) ? "sets.ts" : readdirSync(path.join(ROOT, "src/videos", n)).find((f) => f.endsWith("Short.tsx")));
for (const n of clips) test(`alter Clip ${n}: Licht wie in der Basis`, { skip: !da && `Stand ${BASIS} fehlt in diesem Klon` }, async (t) => {
  const anhang = bauart(n), voll = `src/videos/${n}/${anhang}`, text = readFileSync(path.join(ROOT, voll), "utf8"), offen = anhang === "sets.ts" ? {} : { ersatz: { [voll]: `${text.replace(/^import (\w+) from "[^"]+\.wav";/gm, 'const $1 = "";')}\nexport { SETS };` } };
  const code = `export { SETS } from "./${voll}"; export { PSHOTS } from "./src/videos/${n}/shots.ts"; export { TONE, CHAR } from "./src/videos/pigeon/shade.ts"; export { CARD_K } from "./src/videos/pigeon/cardshade.ts"; export * as THREE from "three";`;
  let alt; try { alt = await laden(code, { ref: BASIS, ...offen }); } catch (e) { t.skip(`lädt schon in der Basis nicht in Node: ${String(e.message).split("\n")[1] ?? e.message}`); return; }
  const neu = await laden(code, offen);
  const reihe = (M) => { const welten = new Map(), out = []; for (const s of M.PSHOTS) { const set = M.SETS[s.id]; if (!welten.has(set)) { try { welten.set(set, set.make({})); } catch (e) { welten.set(set, String(e.message)); } }
    const w = welten.get(set); if (typeof w === "string") { out.push([s.id, w]); continue; }
    for (const f of [s.a, Math.floor((s.a + s.b) / 2), s.b - 1]) { const c = new M.THREE.PerspectiveCamera(40, 9 / 16), sc = new M.THREE.Scene(); w.update(s.id, f, c, sc); const v = [];
      for (const u of Object.values({ ...M.TONE, ...M.CHAR, ...M.CARD_K })) v.push(u.value.toArray?.() ?? u.value);
      w.root.traverse((x) => { if (x.isLight || x.isSprite) v.push([x.position.toArray(), x.intensity, x.color?.getHex(), x.visible, x.material?.opacity]); else if (x.material?.uniforms) v.push(Object.values(x.material.uniforms).map((u) => u.value?.toArray?.() ?? null)); else if (x.isMesh) v.push([x.visible, x.castShadow, x.material?.opacity]); });
      out.push([s.id, f, v, sc.fog && [sc.fog.near, sc.fog.far, sc.fog.color.getHex()], sc.background?.getHex?.() ?? null, w.inside, w.grade, w.poolLook, w.bloom]); } } return out; };
  const a = reihe(alt), b = reihe(neu); assert.deepEqual(b, a); const voll2 = a.filter((x) => x.length > 2).length; if (!voll2) { t.skip("keine Bühne lässt sich ohne Browser aufbauen"); return; } t.diagnostic(`${voll2} Bilder verglichen, ${a.length - voll2} Einstellungen ohne Browser nicht baubar`);
});
