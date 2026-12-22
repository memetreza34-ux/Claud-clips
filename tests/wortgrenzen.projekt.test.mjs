// Q-31 an den vorhandenen Clips: jedes Wort gehört genau einer Einstellung, und Python rechnet wie TypeScript.
// Liest nur projects/*/voice/{lines,words}.json und shots.json (liegen im Git).
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, json } from "../scripts/ts_bundle.mjs";
import { makeTiming } from "../src/lib/timing.ts";

const PY = `
import json, sys
sys.path.insert(0, "scripts"); import shot_timing as T
out = []
for L, W, G in json.load(sys.stdin):
    F = T.windows(L, G)
    out.append({"total": T.total(L), "starts": [T.frame(a) for a, _ in F], "woerter": [[T.frame(x["s"]) for x in T.words_of(W, f)] for f in F],
                "beats": [[T.frame(T.hits(W, f, x["w"])[0][0]["s"]) if T.strip(x["w"]) else None for x in T.words_of(W, f)] for f in F]})
print(json.dumps(out))`;

const clips = readdirSync(path.join(ROOT, "projects")).filter((n) => existsSync(path.join(ROOT, `projects/${n}/voice/words.json`))).map((name) => {
  const lines = json(`projects/${name}/voice/lines.json`), words = json(`projects/${name}/voice/words.json`);
  const plan = existsSync(path.join(ROOT, `projects/${name}/shots.json`)) ? json(`projects/${name}/shots.json`).shots : [];
  return { name, lines, words, g: plan[0]?.lines ? plan.map((s) => s.lines) : lines.map((_, i) => [i]) };
});
// dazu künstliche Halbbilder: 0,35 s * 30 = 10,5 (Python-round und Math.round gehen dort auseinander)
clips.push({ name: "künstlich", lines: [{ id: 0, text: "a b", start: 0, end: 0.35 }, { id: 1, text: "c", start: 0.35, end: 1 }], words: [{ w: "a", s: 0.15, e: 0.2 }, { w: "b", s: 0.25, e: 0.35 }, { w: "c", s: 0.35, e: 1 }], g: [[0], [1]] });
const py = JSON.parse(execFileSync("python3", ["-c", PY], { cwd: ROOT, input: JSON.stringify(clips.map((c) => [c.lines, c.words, c.g])), encoding: "utf8", maxBuffer: 1 << 26 }));

clips.forEach(({ name, lines, words, g }, k) => test(`Wortzuordnung ${name}`, () => {
  const T = makeTiming(lines, words, g), je = T.SHOTS.map((s) => T.wordStarts(s.id));
  assert.deepEqual(je.map((x) => x.length), g.map((z) => z.reduce((n, i) => n + lines[i].text.split(/\s+/).filter(Boolean).length, 0)), "Wortzahl je Einstellung wie im Skripttext");
  assert.equal(je.flat().length, words.length);
  T.SHOTS.forEach((s, i) => je[i].forEach((f) => assert.ok(f >= s.a && f < s.b)));
  assert.equal(py[k].total, T.TOTAL);
  assert.deepEqual(py[k].starts, T.SHOTS.map((s) => s.a));
  assert.deepEqual(py[k].woerter, je);
  const strip = (s) => s.replace(/[„“"”‚‘’…–—.,:;?!()]/g, "");
  let n = 0;
  T.SHOTS.forEach((s, i) => py[k].beats[i].forEach((f) => { const w = words[n++].w; if (strip(w)) assert.equal(f, T.beat(s.id, w), `${w} in ${s.id}`); }));
}));
