// Set registry mapping all 14 shots of "Der Große Gestank von London" across 9 bespoke Victorian sets.
import { OwnSet } from "../../lib/CodeShort";
import { PSHOTS, PLACES } from "./shots";
import { StageWorld, stageDof } from "./stage";
import { ThamesWorld, thamesDof } from "./thames";
import { DockWorld, dockDof } from "./dock";
import { PumpWorld, pumpDof } from "./pump";
import { ParliamentWorld, parliamentDof } from "./parliament";
import { HallWorld, hallDof } from "./hall";
import { OfficeWorld, officeDof } from "./office";
import { BoardWorld, boardDof } from "./board";
import { KitchenWorld, kitchenDof } from "./kitchen";
import { SewerWorld, sewerDof } from "./sewer";

const MAKE: Record<string, OwnSet> = {
  stage: { key: "stage", make: (k) => new StageWorld(k), dof: stageDof },
  thames: { key: "thames", make: (k) => new ThamesWorld(k), dof: thamesDof },
  dock: { key: "dock", make: (k) => new DockWorld(k), dof: dockDof },
  pump: { key: "pump", make: (k) => new PumpWorld(k), dof: pumpDof },
  parliament: { key: "parliament", make: (k) => new ParliamentWorld(k), dof: parliamentDof },
  hall: { key: "hall", make: (k) => new HallWorld(k), dof: hallDof },
  office: { key: "office", make: (k) => new OfficeWorld(k), dof: officeDof },
  board: { key: "board", make: (k) => new BoardWorld(k), dof: boardDof },
  kitchen: { key: "kitchen", make: (k) => new KitchenWorld(k), dof: kitchenDof },
  sewer: { key: "sewer", make: (k) => new SewerWorld(k), dof: sewerDof },
};
export const SETS: Record<number, OwnSet> = Object.fromEntries(PSHOTS.map((s, i) => [s.id, MAKE[PLACES[i]] ?? MAKE.stage]));
export const XF = new Set(PSHOTS.filter((s, i) => i > 0 && PLACES[i] !== PLACES[i - 1]).map((s) => s.id));
