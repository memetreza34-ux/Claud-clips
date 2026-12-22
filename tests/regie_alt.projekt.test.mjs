// Alte Clips gegen den Stand vor Phase 06/11/13 (nur lesen): Einstellungen, Länge, Blenden, Wortmarken-Auflösung und jede Kamera.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, laden } from "../scripts/ts_bundle.mjs";

const BASIS = "ea89bd5", da = spawnSync("git", ["cat-file", "-e", `${BASIS}^{commit}`], { cwd: ROOT }).status === 0;
const clips = readdirSync(path.join(ROOT, "src/videos")).filter((n) => ["shots.ts", "sets.ts"].every((f) => existsSync(path.join(ROOT, "src/videos", n, f))));
const rund = (c) => [...c.pos, ...c.look, c.fov, c.roll].map((x) => +x.toFixed(9));
for (const n of clips) test(`alter Clip ${n} rechnet wie vorher`, { skip: !da && `Stand ${BASIS} fehlt in diesem Klon` }, async (t) => {
  const code = `export * as S from "./src/videos/${n}/shots.ts"; export * as Z from "./src/videos/${n}/sets.ts";`;
  let alt, neu; try { alt = await laden(code, { ref: BASIS }); } catch (e) { t.skip(`lädt schon in der Basis nicht in Node: ${String(e.message).split("\n")[1] ?? e.message}`); return; }
  neu = await laden(code);
  const werte = (M) => ({ shots: M.S.PSHOTS, total: M.S.TOTAL ?? M.S.END, xf: [...(M.S.XF ?? M.Z.XF ?? [])], woerter: M.S.T ? M.S.PSHOTS.map((s) => [M.S.T.wordStarts(s.id), M.S.T.phrases(s.id)]) : null });
  assert.deepEqual(werte(neu), werte(alt));
  const welt = (M) => { const w = new Map(); return (id) => { const s = M.Z.SETS[id]; if (!w.has(s)) w.set(s, s.make({})); return [w.get(s), s]; }; }, A = welt(alt), N = welt(neu); let bilder = 0;
  for (const s of alt.S.PSHOTS) for (let f = s.a; f < s.b; f++) {
    const [wa, sa] = A(s.id), [wn, sn] = N(s.id), ka = wa.camAt(s.id, f), kn = wn.camAt(s.id, f); bilder++;
    assert.deepEqual(rund(kn), rund(ka), `Einstellung ${s.id}, Bild ${f}`);
    const da = sa.dof(s.id, f), dn = sn.dof(s.id, f); assert.deepEqual([dn.cInf, dn.focus?.(f)], [da.cInf, da.focus?.(f)]);
  }
  assert.ok(bilder > 0); t.diagnostic(`${bilder} Bilder verglichen`);
});

// ältere Bauart ohne sets.ts: jede exportierte Kamera ({cam, dof} aus flight) und die Einstellungen
for (const n of ["rattenwal", "rattenschwanz", "toastrick", "toastprobe"]) test(`alter Clip ${n} (flight) rechnet wie vorher`, { skip: !da && `Stand ${BASIS} fehlt in diesem Klon` }, async (t) => {
  const code = readdirSync(path.join(ROOT, "src/videos", n)).filter((f) => f.endsWith(".ts")).map((f) => `export * as ${f.replace(".ts", "_")} from "./src/videos/${n}/${f}";`).join("\n");
  const alt = await laden(code, { ref: BASIS }), neu = await laden(code), S = alt.shots_, ende = S.TOTAL ?? S.END ?? S.PSHOTS?.at(-1).b; let kameras = 0;
  assert.deepEqual([neu.shots_.PSHOTS, neu.shots_.TOTAL, neu.shots_.END], [S.PSHOTS, S.TOTAL, S.END]);
  for (const [m, M] of Object.entries(alt)) for (const [k, F] of Object.entries(M)) if (typeof F?.cam === "function" && typeof F?.dof === "function") {
    kameras++; const G = neu[m][k];
    for (let f = 0; f < ende; f++) { assert.deepEqual(rund(G.cam(f)), rund(F.cam(f)), `${k}, Bild ${f}`); const x = G.dof(f), y = F.dof(f); assert.deepEqual([x.cInf, x.focus()], [y.cInf, y.focus()]); }
  }
  assert.ok(kameras > 0, "keine Kamera gefunden"); t.diagnostic(`${kameras} Kameras über ${ende} Bilder verglichen`);
});
