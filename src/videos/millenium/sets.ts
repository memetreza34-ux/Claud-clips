import { OwnSet } from "../../lib/CodeShort";
import { PSHOTS, PLACES } from "./shots";
import { ThamesWorld, thamesDof } from "./thames";
import { LabWorld, labDof } from "./lab";

const bridge: OwnSet = { key: "thames", make: (key) => new ThamesWorld(key), dof: thamesDof };
const lab: OwnSet = { key: "lab", make: (key) => new LabWorld(key), dof: labDof };

export const SETS: Record<number, OwnSet> = Object.fromEntries(
  PSHOTS.map(({ id }, index) => [id, PLACES[index] === "lab" ? lab : bridge]),
);
export const XF = new Set(PSHOTS.filter(({ id }) => id === 6 || id === 11).map(({ id }) => id));
