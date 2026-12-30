// Sets of "Der See mit dem Stöpsel": every place comes from the set library (src/sets, catalogue src/sets/LIBRARY.md),
// driven by projects/peigneur/shots.json (place, kamera, cast, text per shot). A gag only this clip needs: extend() a place
// and pass it in places (see src/sets/clip.ts).
import plan from "../../../projects/peigneur/shots.json";
import { librarySets } from "../../sets/clip";
import { Plan } from "../../sets/place";
import { PSHOTS, T } from "./shots";

export const { SETS, LOOK } = librarySets(plan as unknown as Plan, T, PSHOTS);
