// Timeline of "Der Bankraub im Radio": voice (projects/bankraub/voice) plus the plan in projects/bankraub/shots.json (docs/REGIE.md).
import lines from "../../../projects/bankraub/voice/lines.json";
import words from "../../../projects/bankraub/voice/words.json";
import plan from "../../../projects/bankraub/shots.json";
import { regie, RegiePlan } from "../../lib/regie";
import { ShotRow } from "../../lib/room";

export const T = regie(lines, words, plan as unknown as RegiePlan);
export const { TOTAL, SHOTS, beat, A, B, BLENDEN, SCHREIBWEISE, words: spoken } = T;
export const PSHOTS: ShotRow[] = SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] }));
export const PLACES = plan.shots.map((s) => s.place);
