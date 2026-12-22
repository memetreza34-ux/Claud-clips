// Zeit: makeTiming, beat, phrases, wordStarts. Nur erfundene Daten, geprüft wird src/lib/timing.ts selbst.
import test from "node:test";
import assert from "node:assert/strict";
import { makeTiming, FPS } from "../src/lib/timing.ts";

const L = (...z) => z.map(([start, end], id) => ({ id, text: "", start, end }));
const W = (...z) => z.map(([w, s, e = s + 0.1]) => ({ w, s, e }));
// drei Zeilen mit 0,04 s Abstand wie aus tts.py
const zeilen = L([0, 2], [2.04, 4], [4.04, 6]);
const worte = W(["Der", 0], ["Wal,", 0.5], ["der", 1], ["Wal", 1.5], ["Also", 2.04], ["Walfang", 2.6], ["wal", 3.2], ["Ende", 4.04], ["gut.", 5]);

test("1 Einstellungen: Beginn 0, lückenlos, Ende TOTAL, auch gruppiert", () => {
  for (const g of [undefined, [[0], [1, 2]], [[0, 1, 2]], [[0, 1], [2]]]) {
    const { SHOTS, TOTAL, A, B } = makeTiming(zeilen, worte, g);
    assert.equal(SHOTS[0].a, 0); assert.equal(SHOTS.at(-1).b, TOTAL);
    assert.deepEqual(SHOTS.map((s) => s.id), SHOTS.map((_, i) => i + 1));
    SHOTS.forEach((s, i) => { assert.ok(Number.isInteger(s.a) && s.b > s.a); if (i) assert.equal(s.a, SHOTS[i - 1].b); assert.equal(A(s.id), s.a); assert.equal(B(s.id), s.b); });
    assert.ok(TOTAL >= zeilen.at(-1).end * FPS);
  }
  const spaet = makeTiming(L([0.5, 2], [2.04, 3]), []);
  assert.equal(spaet.SHOTS[0].a, 0);
});

test("2 beat: genaues Wort vor Wortanfang, n-tes Vorkommen, Fehler bei fehlendem Wort", () => {
  const { beat } = makeTiming(zeilen, worte);
  assert.equal(beat(1, "Wal"), 15);
  assert.equal(beat(1, "wal", 1), 45);
  assert.equal(beat(2, "wal"), 96, "genaues 'wal' geht vor 'Walfang', obwohl es später kommt");
  assert.equal(beat(2, "walf"), 78);
  assert.throws(() => beat(1, "Ende"), /no word/);
  assert.throws(() => beat(1, "Wal", 2), /no word/);
  assert.throws(() => makeTiming(zeilen, []).beat(1, "Wal"), /no word/);
});

test("2b gleiche Startzeiten bleiben getrennte Vorkommen", () => {
  const { beat, wordStarts } = makeTiming(L([0, 2]), W(["ja", 1, 1], ["ja", 1, 1.2], ["ja", 1.5]));
  assert.deepEqual([0, 1, 2].map((n) => beat(1, "ja", n)), [30, 30, 45]);
  assert.equal(wordStarts(1).length, 3);
});

test("3a phrases: erstes Wort, nach Satzzeichen, nach Pause; aufsteigend und Teil der Wortanfänge", () => {
  const T = makeTiming(L([0, 4]), W(["Eins,", 0, 0.3], ["zwei", 0.35, 0.6], ["drei", 0.62, 0.9], ["vier", 1.3, 1.5]));
  assert.deepEqual(T.phrases(1), [0, 11, 39]);
  assert.deepEqual(makeTiming(zeilen, []).phrases(1), []);
});
