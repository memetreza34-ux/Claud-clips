// Q-31: jedes Wort gehört zu genau einer Einstellung, und sein Bild liegt in ihr.
import test from "node:test";
import assert from "node:assert/strict";
import { makeTiming } from "../src/lib/timing.ts";

const L = (...z) => z.map(([start, end], id) => ({ id, text: "", start, end }));
const W = (...z) => z.map(([w, s, e = s + 0.1]) => ({ w, s, e }));
const zeilen = L([0, 2], [2.04, 4], [4.04, 6]);
const alle = (T) => T.SHOTS.flatMap((s) => T.wordStarts(s.id));

test("Q-31 das erste Wort der nächsten Zeile gehört nicht zur vorigen", () => {
  const T = makeTiming(zeilen, W(["eins", 0], ["zwei", 2.04], ["drei", 4.04]));
  assert.deepEqual([1, 2, 3].map(T.wordStarts), [[0], [61], [121]]);
  assert.deepEqual([1, 2, 3].map(T.phrases), [[0], [61], [121]]);
  assert.throws(() => T.beat(1, "zwei"), /no word/);
  assert.equal(T.beat(2, "zwei"), 61);
});

test("Q-31 Gruppen: innerhalb bleibt alles, nur die Gruppengrenze trennt", () => {
  const w = W(["a", 0], ["b", 2.04], ["c", 4.04]);
  assert.deepEqual([1, 2].map(makeTiming(zeilen, w, [[0, 1], [2]]).wordStarts), [[0, 61], [121]]);
  assert.deepEqual([1, 2].map(makeTiming(zeilen, w, [[0], [1, 2]]).wordStarts), [[0], [61, 121]]);
});

test("Q-31 Ränder: vor der ersten Zeile, in der Pause, über die Grenze gesprochen, nach der letzten Zeile", () => {
  const T = makeTiming(L([0.3, 2], [2.04, 4]), W(["früh", 0.1], ["lang", 1.9, 2.4], ["pause", 2.02], ["da", 2.04], ["spät", 4.1]));
  assert.deepEqual(T.wordStarts(1), [3, 57, 60]);
  assert.deepEqual(T.wordStarts(2), [61, 123]);
});

test("Q-31 Rundung: kein Einsatz außerhalb der eigenen Einstellung, auch ohne Sprechpause", () => {
  for (let k = 0; k < 400; k++) {
    const g = Math.round((1 + k * 0.0071) * 1000) / 1000, vor = Math.round((g - 0.001) * 1000) / 1000;
    const T = makeTiming(L([0, g], [g, g + 2]), W(["vor", vor, g], ["auf", g]));
    assert.equal(T.wordStarts(1).length, 1); assert.equal(T.wordStarts(2).length, 1);
    for (const s of T.SHOTS) for (const f of [...T.wordStarts(s.id), ...T.phrases(s.id)]) assert.ok(f >= s.a && f < s.b, `Grenze ${g}: Bild ${f} nicht in ${s.a}-${s.b}`);
    assert.ok(T.beat(1, "vor") < T.B(1)); assert.equal(T.beat(2, "auf"), T.A(2));
  }
});

test("Q-31 jedes Wort genau einmal, bei zufälligen Zeiten und Gruppen", () => {
  let z = 7; const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647, r3 = (x) => Math.round(x * 1000) / 1000;
  for (let n = 0; n < 200; n++) {
    const zl = [], w = []; let t = 0;
    for (let i = 0; i < 6; i++) {
      const start = r3(t), end = r3(t + 0.4 + 2 * zufall());
      for (let k = 0, m = 1 + Math.floor(5 * zufall()); k < m; k++) w.push(r3(start + (end - start) * zufall()));
      zl.push([start, end]); t = end + [0, 0.02, 0.04, 0.3][Math.floor(4 * zufall())];
    }
    w.sort((a, b) => a - b);
    const c = 1 + Math.floor(5 * zufall()), T = makeTiming(L(...zl), W(...w.map((s) => ["x", s])), [[...Array(c).keys()], [...Array(6 - c).keys()].map((i) => i + c)]);
    assert.equal(alle(T).length, w.length);
    for (const s of T.SHOTS) for (const f of T.wordStarts(s.id)) assert.ok(f >= s.a && f < s.b);
  }
});

test("ungültige Eingaben: klare Meldung statt stillem Unsinn", () => {
  assert.throws(() => makeTiming([], []), /lines/);
  assert.throws(() => makeTiming(zeilen, [], []), /shot/);
  assert.throws(() => makeTiming(zeilen, [], [[0], []]), /shot 2/);
  assert.throws(() => makeTiming(zeilen, [], [[0], [7]]), /shot 2/);
  assert.throws(() => makeTiming(zeilen, [], [[1], [0]]), /shot 1/);
  assert.throws(() => makeTiming(L([0, 2], [NaN, 3]), []), /line/);
  assert.throws(() => makeTiming(zeilen, W(["x", NaN])), /word/);
  assert.throws(() => makeTiming(zeilen, worteOhne()).beat(1, "…"), /no word/);
});
const worteOhne = () => W(["da", 0]);
