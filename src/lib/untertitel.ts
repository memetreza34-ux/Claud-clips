// Wann welches Wort als Untertitel steht. Reine Rechnung für Captions.tsx, in Bildern, [a, b).
import { FPS } from "./timing";
import MASSE from "./schriftmasse.json";

type Word = { w: string; s: number; e: number; unsicher?: { grund: string } };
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

// ---------- neue Clips (mit Regieplan): 1 bis 3 Wörter, eigene Schrift, siehe docs/UNTERTITEL.md ----------
/** Breite 1080. Mitte bei 540, rechts sind ab 960 die Knöpfe der App: 840 bleiben, davon geht der Rand ab */
export const SATZ = { groesse: 84, klein: 56, rand: 13, breite: 840 - 14, hoechstens: 3, mindest: 9 };
/** Breite eines Textes in Pixeln, ohne Unterschneidung gerechnet, also eher zu breit */
export const breite = (t: string, groesse = SATZ.groesse) => [...t].reduce((s, z) => s + ((MASSE as Record<string, number>)[z] ?? 0.75), 0) * groesse;
/** so groß wie üblich, nur zu breite Wörter kleiner */
export const groesse = (t: string) => Math.max(SATZ.klein, Math.min(SATZ.groesse, Math.floor((SATZ.groesse * SATZ.breite) / breite(t))));
/** steht ungern am Ende einer Gruppe: gehört zum nächsten Wort */
const VORN = new Set("der die das den dem des ein eine einen einem einer und oder aber denn dass weil wenn als wie in im an am auf aus bei mit von vom zu zum zur für um über unter vor nach durch ihr ihre sein seine kein keine rund fast sehr so".split(" "));

/** Beginn nicht sicher gemessen (scripts/words.py, messen). Nur diese Gründe, sonst änderten sich fertige Clips */
const WACKELT = new Set(["Messungen uneins", "zu kurz"]);
/** Fasst schnelle Wörter zusammen und lässt langsame allein. Sucht je Satzstück die günstigste Aufteilung: jede Gruppe lange genug zu
 *  lesen (mindest Bilder), möglichst wenige Wörter, kein Artikel am Ende, kein Komma mittendrin, nie breiter als SATZ.breite. */
export const gruppen = (roh: Word[], halten = 0.4, schreibweise: Record<string, string> = {}): Spanne[] => {
  const words = roh.map((w) => { const [, v, k, n] = clean(w.w).match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u)!; return { ...w, w: v + (Object.hasOwn(schreibweise, k) ? schreibweise[k] : k) + n }; });
  const out: Spanne[] = [], bild = (s: number) => Math.round(s * FPS);
  for (let von = 0; von < words.length;) {
    let bis = von + 1;
    while (bis < words.length && !/[.?!:…]$/.test(words[bis - 1].w) && words[bis].s - words[bis - 1].e <= 0.35) bis++;
    const n = bis - von, W = words.slice(von, bis), text = (i: number, j: number) => W.slice(i, j).map((x) => x.w).join(" ");
    const ende = (j: number) => { const e = bild(W[j - 1].e + halten), k = von + j; return k < words.length ? Math.min(bild(words[k].s), e) : e; };
    const best = Array<number>(n + 1).fill(Infinity), woher = Array<number>(n + 1).fill(0); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - SATZ.hoechstens); i < j; i++) {
      const t = text(i, j), k = j - i; if (k > 1 && breite(t) > SATZ.breite) continue;
      const fehlt = Math.max(0, SATZ.mindest - (ende(j) - bild(W[i].s)));
      const kosten = best[i] + 0.5 * fehlt * fehlt + [0, 0, 0.6, 1.6][k] + (i > 0 && WACKELT.has(W[i].unsicher?.grund ?? "") ? 1 : 0) + (j < n && VORN.has(W[j - 1].w.toLowerCase()) ? 1.5 : 0) + 3 * W.slice(i, j - 1).filter((x) => /[,;–]$/.test(x.w)).length;
      if (kosten < best[j]) { best[j] = kosten; woher[j] = i; }
    }
    const teil: Spanne[] = [];
    for (let j = n; j > 0; j = woher[j]) teil.unshift({ w: text(woher[j], j), a: bild(W[woher[j]].s), b: ende(j) });
    out.push(...teil); von = bis;
  }
  // Kein Wort darf still verschwinden: Eine Gruppe ohne eigenes Bild geht im Nachbarn auf
  for (let i = 0; i < out.length;) {
    if (out[i].b > out[i].a) { i++; continue; }
    const j = i + 1 < out.length ? i + 1 : i - 1; if (j < 0) { out[i].b = out[i].a + 1; break; }
    const [l, r] = i < j ? [i, j] : [j, i]; out.splice(l, 2, { w: `${out[l].w} ${out[r].w}`, a: out[l].a, b: Math.max(out[l].b, out[r].b) }); i = Math.max(0, l);
  }
  return out;
};
