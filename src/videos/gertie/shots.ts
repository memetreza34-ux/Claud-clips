// Timeline of "Die Brücke, die sich selbst zerriss": voice lines (projects/gertie/voice) grouped into shots by projects/gertie/shots.json.
import lines from "../../../projects/gertie/voice/lines.json";
import words from "../../../projects/gertie/voice/words.json";
import plan from "../../../projects/gertie/shots.json";
import { makeTiming } from "../../lib/timing";
import { ShotRow } from "../../lib/room";

export const T = makeTiming(lines, words, plan.shots.map((s) => s.lines));
export const { TOTAL, SHOTS, beat, A, B } = T;
export const PSHOTS: ShotRow[] = SHOTS.map((s, i) => ({ ...s, light: (plan.shots[i]?.light ?? "warm") as ShotRow["light"] }));
export const PLACES = plan.shots.map((s) => s.place);
export { words };
