// Timeline of "Die Brücke, die beim Gehen wackelte": voice lines (projects/millenium/voice) grouped into shots by projects/millenium/shots.json.
import lines from "../../../projects/millenium/voice/lines.json";
import words from "../../../projects/millenium/voice/words.json";
import plan from "../../../projects/millenium/shots.json";
import { makeTiming } from "../../lib/timing";
import { ShotRow } from "../../lib/room";

export const T = makeTiming(lines, words, plan.shots.map((s) => s.lines));
export const { TOTAL, SHOTS, beat, A, B } = T;
export const PSHOTS: ShotRow[] = SHOTS.map((s, i) => ({ ...s, light: (plan.shots[i]?.light ?? "warm") as ShotRow["light"] }));
export const PLACES = plan.shots.map((s) => s.place);
export { words };
