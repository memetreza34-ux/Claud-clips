// "Warum Hanoi für Rattenschwänze bezahlte": eight camera flights in four places, joined by short dissolves.
// Word starts come straight from the recording, so every cue moves along when the voice is recorded again.
import words from "../../../projects/rattenschwanz/voice/words.json";
import type { ShotRow } from "../../lib/room";

const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9-]/g, "");
/** first frame of the n-th occurrence of a word */
export const at = (w: string, n = 1) => {
  let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return Math.round(x.s * 30);
  throw new Error(`rattenschwanz: word ${w} (${n}) not in words.json`);
};
export const END = Math.round(words[words.length - 1].e * 30) + 14;
/** first frame of each flight */
export const A = { hook: 0, quer: at("Sache") - 8, faenger: at("Ein", 1) - 6, amt: at("Also") - 6, strasse: at("Doch", 2) - 6, farm: at("Denn") - 6, ende: at("Prämie") - 10, pest: at("Ein", 2) - 6 };
const starts = [A.hook, A.quer, A.faenger, A.amt, A.strasse, A.farm, A.ende, A.pest, END];
const L: ShotRow["light"][] = ["day", "day", "day", "day", "day", "day", "day", "night"];
/** the eight places of the clip (old flight starts): which world is on screen when */
export const PLACES = L.map((light, i) => ({ id: i + 1, a: starts[i], b: starts[i + 1], light }));

// ---------------- whale grammar (2026-12-21): one shot per sentence ----------------
/** first word of every shot (its n-th occurrence), the place it plays in and its light */
const CUTS: [string, number, number][] = [
  ["Er", 1, 1], ["Und", 1, 1], ["Die", 1, 2], ["Franzosen", 1, 2], ["Doch", 1, 2], ["Sie", 2, 2], ["Und", 3, 2],
  ["Ein", 1, 3], ["An", 1, 3], ["Trotzdem", 1, 3],
  ["Also", 1, 4], ["Für", 1, 4], ["Und", 4, 4], ["Die", 5, 4], ["Der", 3, 4], ["Bald", 2, 4],
  ["Doch", 2, 5], ["Dann", 3, 5],
  ["Denn", 1, 6], ["Eine", 4, 6], ["Vor", 1, 6],
  ["Die", 8, 7], ["Doch", 3, 7], ["Ein", 2, 8],
];
const cs = CUTS.map(([w, n]) => Math.max(0, at(w, n) - 3));
cs[0] = 0;
/** shot id -> place id (1 hook, 2 quer, 3 faenger, 4 amt, 5 strasse, 6 farm, 7 ende, 8 pest) */
export const PLACE_OF = CUTS.map((c) => c[2]);
export const PSHOTS: ShotRow[] = cs.map((a, i) => ({ id: i + 1, a, b: cs[i + 1] ?? END, light: L[CUTS[i][2] - 1] }));
/** a shot crossfades in when the place changes, otherwise it cuts */
export const XF = new Set(PSHOTS.filter((s, i) => i > 0 && PLACE_OF[i] !== PLACE_OF[i - 1]).map((s) => s.id));
export const TOTAL = END;
/** every shot start: the camera flights cut here */
export const CUT_FRAMES = PSHOTS.map((s) => s.a);
export { words };
