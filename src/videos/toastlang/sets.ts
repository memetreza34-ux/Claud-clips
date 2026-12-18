// Sets of "Warum Toast auf die Butter fällt (lang)": every place comes from the set library (src/sets, catalogue src/sets/LIBRARY.md),
// driven by projects/toastlang/shots.json (place, cam, cast, text per shot). A gag only this clip needs: extend() a place
// and pass it in places (see src/sets/clip.ts).
import plan from "../../../projects/toastlang/shots.json";
import { librarySets } from "../../sets/clip";
import { Plan } from "../../sets/place";
import { laborTurm } from "../toast/turm";
import { PSHOTS, T } from "./shots";

export const { SETS, XF } = librarySets(plan as unknown as Plan, T, PSHOTS, { places: { labor: laborTurm } });
