// Wann welches Wort als Untertitel steht. Reine Rechnung für Captions.tsx, in Bildern, [a, b).
import { FPS } from "./timing";

type Word = { w: string; s: number; e: number };
export type Spanne = { w: string; a: number; b: number };
const clean = (w: string) => w.replace(/["„“”]/g, "");

/** `halten`: so lange (s) bleibt ein Wort höchstens nach seinem Ende stehen. Ohne Angabe (alte Clips) steht es bis zum nächsten
 *  Wort, also auch durch eine lange Pause. */
export const spannen = (words: Word[], mode: "short" | "long", halten = Infinity): Spanne[] => {
  const out: Spanne[] = [];
  if (!words.length) return out;
  if (mode === "short") {
    let prev = 0;
    words.forEach((w, i) => {
      const st = Math.max(w.s, prev), nxt = i + 1 < words.length ? Math.min(words[i + 1].s, w.e + halten) : w.e + Math.min(0.4, halten), en = Math.max(nxt, st + 4 / FPS);
      prev = en; out.push({ w: clean(w.w), a: st * FPS, b: en * FPS });
    });
    return out;
  }
  // phrases of up to 7 words, broken after sentence ends and pauses over 0.35 s
  let cur: Word[] = [];
  const flush = (end: number) => { if (cur.length) out.push({ w: cur.map((x) => clean(x.w)).join(" "), a: cur[0].s * FPS, b: end * FPS }); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1], gap = next ? next.s - w.e : 1;
    if (cur.length >= 7 || /[.?!]$/.test(w.w) || gap > 0.35) flush(next ? Math.min(next.s, w.e + 0.6) : w.e + 0.6);
  });
  flush(words[words.length - 1].e + 0.6);
  return out;
};
