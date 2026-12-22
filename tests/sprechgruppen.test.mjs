// Phase 14a: Zeiten aus Sprechgruppen (scripts/words.py, erfundene Worterkennung) laufen unverändert durch src/lib/timing.ts.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { ROOT } from "../scripts/ts_bundle.mjs";
import { makeTiming } from "../src/lib/timing.ts";

// Zeilen 0-1 und 2-3 sind je eine Sprechgruppe, dazwischen 0,5 s Pause. „dann“ wird nicht erkannt, die Jahreszahl als Ziffern.
const PY = `
import json, sys
sys.path.insert(0, "scripts"); import words as W
Z = ["Der Wal kam 1908.", "Dann knallt es.", "Lytle lacht.", "Der Wal nicht."]
def h(s): return [(w, i * .3, i * .3 + .25) for i, w in enumerate(s.split()) if w != "dann"]
L, V = [], []
for a, ids, text in ((0.0, (0, 1), "der wal kam 1908 dann knallt es"), (2.6, (2, 3), "leitel lacht der wal nicht")):
    n = len(text.split()) * .3
    l, w, _ = W.gruppe([(i, Z[i]) for i in ids], {"Lytle": "Leitel"}, "de", h(text), n)
    L += [W.verschieben(x, a) for x in l]; V += [W.verschieben(x, a) for x in w]
print(json.dumps([L, V]))`;
const [lines, words] = JSON.parse(execFileSync("python3", ["-B", "-c", PY], { cwd: ROOT, encoding: "utf8" }));
const text = (ids) => ids.flatMap((i) => lines[i].text.split(" "));

test("14a jede Einstellung bekommt genau ihre Wörter, egal wie Gruppen und Einstellungen liegen", () => {
  for (const plan of [undefined, [[0], [1, 2], [3]], [[0, 1, 2], [3]], [[0, 1, 2, 3]]]) {
    const T = makeTiming(lines, words, plan);
    T.SHOTS.forEach((s) => assert.equal(T.wordStarts(s.id).length, text(s.lines).length));
    for (const s of T.SHOTS) assert.equal(T.beat(s.id, text(s.lines)[0]) >= s.a && T.phrases(s.id).every((f) => f >= s.a && f < s.b), true);
  }
});

test("14a Wortmarken über Zeilengrenzen in einer Gruppe, wiederholtes Wort, Schreibweise aus dem Skript", () => {
  const T = makeTiming(lines, words);
  assert.equal(T.beat(1, "1908"), 27); assert.equal(T.beat(2, "knallt"), 45); assert.equal(T.beat(3, "Lytle"), 78);
  assert.ok(T.beat(4, "Wal") > T.A(4)); assert.throws(() => T.beat(1, "Dann"));
});

test("14a die geplante Pause gehört zur Einstellung davor, Unsicherheit bleibt sichtbar", () => {
  const T = makeTiming(lines, words, [[0, 1], [2, 3]]);
  assert.equal(T.A(2), 78); assert.ok(T.B(1) - Math.round(lines[1].end * 30) >= 15);
  assert.equal(lines[1].unsicher.grund, "geschätzt"); assert.deepEqual(words.filter((w) => w.unsicher).map((w) => w.w), ["Dann"]);
});
