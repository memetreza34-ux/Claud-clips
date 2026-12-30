// Dieselbe Handlung zweimal: vorher ohne, nachher mit der Bewegungsschicht. Der Plan ist sonst Wort für Wort gleich
import { regie } from "../../src/lib/regie";
import type { ShotRow } from "../../src/lib/room";
import { librarySets } from "../../src/sets/clip";
import type { Plan } from "../../src/sets/place";
import json from "./shots.json";
export const fassung = (neu: boolean) => {
  const plan = JSON.parse(JSON.stringify(json)) as Plan;
  if (!neu) { delete plan.bewegung; for (const s of plan.shots) for (const c of s.cast ?? []) for (const o of c.on ?? []) { delete o.still; delete o.fuehrt; delete o.hol; } }
  const T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[];
  return { plan, T, SHOTS, ...librarySets(plan, T as never, SHOTS) };
};
