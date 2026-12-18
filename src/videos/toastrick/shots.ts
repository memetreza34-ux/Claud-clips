// "Toast, ganzer Clip auf Ricks Art" (v3): ten places, one flight each, joined by short dissolves on a similar picture.
// Word starts come straight from the recording, so every cue moves along when the voice is recorded again.
import words from "../../../projects/toastrick/voice/words.json";
import type { ShotRow } from "../../lib/room";

const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß-]/g, "");
/** first frame of the n-th occurrence of a word */
export const at = (w: string, n = 1) => {
  let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return Math.round(x.s * 30);
  throw new Error(`toastrick: word ${w} (${n}) not in words.json`);
};
export const END = Math.round(words[words.length - 1].e * 30) + 12;
/** first frame of each place */
export const A = { school: 0, breakfast: at("Du", 1) - 2, tv: at("Ein", 1) - 3, toss: at("Moment") - 5, study: at("Auch") - 4, pool: at("Stell") - 4, table: at("Genau", 2) - 3,
  award: at("Für", 2) - 5, floor: at("Und", 7), end: at("Also", 2) - 5 };
const starts = [A.school, A.breakfast, A.tv, A.toss, A.study, A.pool, A.table, A.award, A.floor, A.end, END];
const L: ShotRow["light"][] = ["day", "day", "warm", "day", "warm", "day", "day", "warm", "day", "day"];
export const PSHOTS: ShotRow[] = L.map((light, i) => ({ id: i + 1, a: starts[i], b: starts[i + 1], light }));
export const XF = new Set([2, 3, 4, 5, 6, 7, 8, 9, 10]);
export { words };
