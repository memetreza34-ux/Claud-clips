// Which set plays each shot of "Mehr Geld für weniger Ratten" (v2, 8 places across 14 shots).
import { OwnSet } from "../../lib/CodeShort";
import { PLACES, PSHOTS } from "./shots";
import { BoardWorld, boardDof } from "./board";
import { CounterWorld, counterDof } from "./counter";
import { GardenWorld, gardenDof } from "./garden";
import { KitchenWorld, kitchenDof } from "./kitchen";
import { OfficeWorld, officeDof } from "./office";
import { SewerWorld, sewerDof } from "./sewer";
import { StreetWorld, streetDof } from "./street";
import { YardWorld, yardDof } from "./yard";

const MAKE: Record<string, OwnSet> = {
  street: { key: "street", make: (k) => new StreetWorld(k), dof: streetDof },
  board: { key: "board", make: (k) => new BoardWorld(k), dof: boardDof },
  sewer: { key: "sewer", make: (k) => new SewerWorld(k), dof: sewerDof },
  office: { key: "office", make: (k) => new OfficeWorld(k), dof: officeDof },
  counter: { key: "counter", make: (k) => new CounterWorld(k), dof: counterDof },
  kitchen: { key: "kitchen", make: (k) => new KitchenWorld(k), dof: kitchenDof },
  yard: { key: "yard", make: (k) => new YardWorld(k), dof: yardDof },
  garden: { key: "garden", make: (k) => new GardenWorld(k), dof: gardenDof },
};

export const SETS: Record<number, OwnSet> = Object.fromEntries(PSHOTS.map((s, i) => [s.id, MAKE[PLACES[i]]]));
/** shots that crossfade in: every change of place */
export const XF = new Set(PSHOTS.filter((s, i) => i > 0 && PLACES[i] !== PLACES[i - 1]).map((s) => s.id));
