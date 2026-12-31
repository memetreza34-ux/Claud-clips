// Q-15: Export der Einstellungen. Der Clip-Code wird durch erfundene Quelltexte ersetzt, der Export selbst ist echt.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT } from "../scripts/ts_bundle.mjs";
import { einstellungen, pruefen } from "../scripts/export_shots.mjs";

const mit = (shots, sets = "export const nichts = 0;") => einstellungen("kprobe", { ersatz: { "src/videos/kprobe/shots.ts": shots, "src/videos/kprobe/sets.ts": sets } });

test("7 Export übernimmt PSHOTS unverändert, auch bei gruppierten Zeilen", async () => {
  const e = await mit(`import { makeTiming } from "../../lib/timing";
    const L = [[0, 2], [2.04, 4], [4.04, 6]].map(([start, end], id) => ({ id, text: "", start, end }));
    export const T = makeTiming(L, [], [[0, 1], [2]]); export const TOTAL = T.TOTAL;
    export const PSHOTS = T.SHOTS.map((s) => ({ ...s, light: "day" })); export const XF = new Set([2]);`);
  assert.deepEqual(e, { clip: "kprobe", total: 190, shots: [{ id: 1, a: 0, b: 121 }, { id: 2, a: 121, b: 190 }], xfade: [[113, 121]] });
});

test("7 Export: Überblendungen aus sets.ts, sonst ehrlich null", async () => {
  const S = "export const PSHOTS = [{ id: 1, a: 0, b: 50 }, { id: 2, a: 50, b: 90 }]; export const END = 90;";
  assert.deepEqual((await mit(S, "export const XF = new Set([2]);")).xfade, [[42, 50]]);
  assert.equal((await mit(S)).xfade, null);
  const kaputt = await mit(S, 'throw new Error("Wort fehlt"); export const XF = new Set();');
  assert.equal(kaputt.xfade, null); assert.match(kaputt.hinweis, /Wort fehlt/);
});

test("7 leere oder widersprüchliche Einstellungen sind Fehler", async () => {
  await assert.rejects(mit("export const PSHOTS = []; export const TOTAL = 90;"), /keine Einstellungen/);
  await assert.rejects(mit("export const TOTAL = 90;"), /keine Einstellungen/);
  await assert.rejects(mit("export const PSHOTS = [{ id: 1, a: 0, b: 50 }];"), /Gesamtlänge/);
  const ok = [{ id: 1, a: 0, b: 50 }, { id: 2, a: 50, b: 90 }], anders = (i, o) => ok.map((s, k) => (k === i ? { ...s, ...o } : s));
  assert.deepEqual(pruefen(ok, 90), []);
  for (const [s, t, re] of [[anders(1, { a: 51 }), 90, /passt es nicht/], [anders(1, { a: 49 }), 90, /passt es nicht/], [anders(0, { a: 3 }), 90, /statt 0/], [anders(1, { id: 1 }), 90, /Nummer 1/],
    [anders(0, { b: NaN }), 90, /ungültig/], [anders(1, { b: 50 }), 50, /ungültig/], [ok, 100, /endet bei 90, der Film bei 100/]]) assert.match(pruefen(s, t).join("; "), re);
});

test("7 Fehler beim Export: Ende 1, verständlich, und keine Datei wird überschrieben", () => {
  const ziel = path.join(mkdtempSync(path.join(os.tmpdir(), "export-")), "shots.json"); writeFileSync(ziel, "alt");
  const p = spawnSync(process.execPath, ["scripts/export_shots.mjs", "gibt_es_nicht", ziel], { cwd: ROOT, encoding: "utf8" });
  assert.equal(p.status, 1); assert.match(p.stderr, /gibt_es_nicht.*shots\.ts fehlt/); assert.equal(readFileSync(ziel, "utf8"), "alt");
});

test("gewollte Ruhe aus dem Plan kommt bei der Endprüfung an, ohne Ruhe fehlt das Feld", async () => {
  const S = (ruhe) => `export const PSHOTS = [{ id: 1, a: 0, b: 50 }, { id: 2, a: 50, b: 90 }]; export const TOTAL = 90; export const T = { fassung: 2, BLENDEN: {}, VORLAUF: 0, SPRACHENDE: 80, EREIGNISSE: [], TOENE: [], hinweise: [], RUHE: ${JSON.stringify(ruhe)} };`;
  assert.deepEqual((await mit(S([{ id: 2, a: 60, b: 75, grund: "x" }]))).ruhe, [[60, 75]]); assert.equal("ruhe" in (await mit(S([]))), false);
});
