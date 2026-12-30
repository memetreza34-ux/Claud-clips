// Timeline of "Der See mit dem Stöpsel": voice (projects/peigneur/voice) plus the plan in projects/peigneur/shots.json (docs/REGIE.md).
import lines from "../../../projects/peigneur/voice/lines.json";
import words from "../../../projects/peigneur/voice/words.json";
import plan from "../../../projects/peigneur/shots.json";
import { regie, RegiePlan } from "../../lib/regie";
import { ShotRow } from "../../lib/room";

export const T = regie(lines, words, plan as unknown as RegiePlan);
export const { TOTAL, SHOTS, beat, A, B, BLENDEN, SCHREIBWEISE, words: spoken } = T;
export const PSHOTS: ShotRow[] = SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] }));
export const PLACES = plan.shots.map((s) => s.place);
