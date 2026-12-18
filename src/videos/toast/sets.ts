// Sets of "Warum Toast auf die Butter fällt": every place comes from the set library (src/sets, catalogue src/sets/LIBRARY.md),
// driven by projects/toast/shots.json (place, cam, cast, text per shot). Gag only this clip needs: the labor gets a
// three-metre table with a ladder; effect "turm" drops a toast off its top, it turns once and lands butter-up.
import plan from "../../../projects/toast/shots.json";
import { librarySets } from "../../sets/clip";
import { Plan } from "../../sets/place";
import { laborTurm } from "./turm";
import { PSHOTS, T } from "./shots";

export const { SETS, XF } = librarySets(plan as unknown as Plan, T, PSHOTS, { places: { labor: laborTurm } });
