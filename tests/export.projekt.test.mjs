// Q-15 an den vorhandenen Clips mit src/videos/<name>/shots.ts und short.json. Kein Ton, kein Bild nötig.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, json } from "../scripts/ts_bundle.mjs";
import { einstellungen } from "../scripts/export_shots.mjs";

const da = (p) => existsSync(path.join(ROOT, p));
const clips = readdirSync(path.join(ROOT, "projects")).filter((n) => da(`projects/${n}/short.json`) && da(`src/videos/${n}/shots.ts`));
test("es gibt Clips zu prüfen", () => assert.ok(clips.length > 0));
for (const n of clips) test(`Export ${n}`, async () => {
  const e = await einstellungen(n);
  assert.ok(e.shots.length); assert.ok(Array.isArray(e.xfade), e.hinweis);
});
// diese beiden Listen wurden früher von Hand geschrieben und sind damit ein unabhängiger Vergleich
for (const n of ["ratten", "gestank"]) test(`Export ${n} gleich der gespeicherten Liste`, async () => {
  const e = await einstellungen(n), alt = json(`projects/${n}/shots_render.json`);
  assert.deepEqual(e.shots, alt.shots.map(({ id, a, b }) => ({ id, a, b }))); assert.deepEqual(e.xfade, alt.xfade);
});
