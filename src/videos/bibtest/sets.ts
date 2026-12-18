// Sets of "Bibliothek-Test": every place comes from the set library (src/sets, catalogue src/sets/LIBRARY.md),
// driven by projects/bibtest/shots.json (place, cam, cast, text per shot). A gag only this clip needs: extend() a place
// and pass it in places (see src/sets/clip.ts).
import plan from "../../../projects/bibtest/shots.json";
import { librarySets } from "../../sets/clip";
import { Plan } from "../../sets/place";
import { PSHOTS, T } from "./shots";

export const { SETS, XF } = librarySets(plan as unknown as Plan, T, PSHOTS);
