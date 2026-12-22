// Clip timeline from the voice: lines.json (start/end per voice line) and words.json (word timings), 30 fps.
// A shot is one voice line by default; `groups` (from projects/<name>/shots.json) joins several lines into one shot,
// which long videos need (hundreds of lines, a shot every 2-8 s). beat(id, word) = start frame of that word in shot id.
export const FPS = 30;
export type Line = { id: number; text: string; start: number; end: number };
export type Word = { w: string; s: number; e: number };
export type Shot = { id: number; a: number; b: number; lines: number[] };

export const strip = (s: string) => s.replace(/[„“"”‚‘’…–—.,:;?!()]/g, "").toLowerCase();

/** Which shot a word belongs to: the shot in whose time it STARTS. Shot i owns [start of its first line, start of the next
 *  shot's first line); the first shot begins at 0, the last ends with the clip. So every word has exactly one shot, however
 *  short the pause between two lines is (Q-31: the old window end + 0.05 s was wider than the 0.04 s pause).
 *  scripts/shot_timing.py is the same rule for the Python tools; tests/ compares both. */
export const makeTiming = (lines: Line[], words: Word[], groups?: number[][]) => {
  if (!lines.length) throw new Error("makeTiming: lines is empty");
  lines.forEach((l, i) => { if (!(l.start >= 0 && l.end >= l.start)) throw new Error(`makeTiming: line ${i} has no valid time (${l.start}-${l.end})`); });
  words.forEach((x, i) => { if (!Number.isFinite(x.s)) throw new Error(`makeTiming: word ${i} (${x.w}) has no start time`); });
  const TOTAL = Math.ceil(lines[lines.length - 1].end * FPS) + 10;
  const gs = groups ?? lines.map((_, i) => [i]);
  if (!gs.length) throw new Error("makeTiming: no shots");
  gs.forEach((g, i) => { if (!g.length || g.some((n) => !lines[n])) throw new Error(`makeTiming: shot ${i + 1} has no valid lines ([${g}] of ${lines.length})`); });
  const from = gs.map((g, i) => (i ? lines[g[0]].start : 0)), to = gs.map((_, i) => from[i + 1] ?? TOTAL / FPS);
  const starts = from.map((s) => Math.round(s * FPS));
  const SHOTS: Shot[] = gs.map((g, i) => ({ id: i + 1, a: starts[i], b: starts[i + 1] ?? TOTAL, lines: g }));
  SHOTS.forEach((s) => { if (s.b <= s.a) throw new Error(`makeTiming: shot ${s.id} is empty or out of order (frames ${s.a}-${s.b})`); });
  const wordsOf = (id: number) => words.filter((x) => x.s >= from[id - 1] && x.s < to[id - 1]);
  /** start frame of a word, kept inside its shot (a word just before the cut may round up onto it) */
  const frameOf = (id: number, x: Word) => Math.min(SHOTS[id - 1].b - 1, Math.round(x.s * FPS));
  /** start frame of `w` in shot `id` (`nth` = occurrence, from 0): exact word match first, prefix fallback only if absent */
  const beat = (id: number, w: string, nth = 0) => {
    const key = strip(w), inShot = wordsOf(id);
    const exact = inShot.filter((x) => strip(x.w) === key);
    const hits = exact.length || !key ? exact : inShot.filter((x) => strip(x.w).startsWith(key));
    if (!hits[nth]) throw new Error(`no word ${w} (#${nth}) in shot ${id}`);
    return frameOf(id, hits[nth]);
  };
  const A = (id: number) => SHOTS[id - 1].a, B = (id: number) => SHOTS[id - 1].b;
  /** start frames of the words in shot `id` that open a phrase (first word, or after , . : ; ? ! or a pause > 0.2 s) */
  const phrases = (id: number) => {
    const ws = wordsOf(id);
    return ws.filter((x, i) => i === 0 || /[,.:;?!]["“”]?$/.test(ws[i - 1].w) || x.s - (ws[i - 1].e ?? ws[i - 1].s) > 0.2).map((x) => frameOf(id, x));
  };
  /** start frames of every word in shot `id` */
  const wordStarts = (id: number) => wordsOf(id).map((x) => frameOf(id, x));
  return { FPS, TOTAL, SHOTS, beat, A, B, phrases, wordStarts };
};
