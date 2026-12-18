// Timeline of "Warum Toast auf die Butter fällt": voice lines (projects/toast/voice) grouped into shots by projects/toast/shots.json.
import lines from "../../../projects/toast/voice/lines.json";
import words from "../../../projects/toast/voice/words.json";
import plan from "../../../projects/toast/shots.json";
import { makeTiming } from "../../lib/timing";
import { ShotRow } from "../../lib/room";

export const T = makeTiming(lines, words, plan.shots.map((s) => s.lines));
export const { TOTAL, SHOTS, beat, A, B } = T;
export const PSHOTS: ShotRow[] = SHOTS.map((s, i) => ({ ...s, light: (plan.shots[i]?.light ?? "warm") as ShotRow["light"] }));
export const PLACES = plan.shots.map((s) => s.place);
export { words };
