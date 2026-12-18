// Probe "erste 13 Sekunden auf Ricks Art": two places, one continuous flight each, joined by a match dissolve from the
// buttered slice on the stage floor to the buttered slice on the breakfast plate. Voice: the v2 recording.
import words from "../../../projects/toastprobe/voice/words.json";
import type { ShotRow } from "../../lib/room";

export const CUT = 139, TOTAL = 411;
export const PSHOTS: ShotRow[] = [{ id: 1, a: 0, b: CUT, light: "warm" }, { id: 2, a: CUT, b: TOTAL, light: "day" }];
export const XF = new Set([2]);
/** word starts in clip frames (words.json x 30) */
export const W = { physiker: 6, preis: 28, bekommen: 33, weil: 48, heraus: 56, warum: 84, dein: 92, toast: 100, immer: 108, butter: 119, faellt: 125,
  stell: 141, du: 155, sitzt: 158, fruehstueck: 171, stoesst: 192, teller: 215, dein2: 235, toast2: 244, rutscht: 254, ueber: 267, kante: 277,
  natuerlich: 299, landet: 308, butter2: 327, meisten: 346, fluchen: 360, dann: 371, wischen: 382, boden: 394 };
export { words };
