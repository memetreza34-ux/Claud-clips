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
const L: ShotRow["light"][] = ["day", "day", "day", "warm", "day", "day", "warm", "night"];
export const PSHOTS: ShotRow[] = L.map((light, i) => ({ id: i + 1, a: starts[i], b: starts[i + 1], light }));
export const XF = new Set([2, 3, 4, 5, 6, 7, 8]);
export const TOTAL = END;
export { words };
