// "Warum Hanoi für Rattenschwänze bezahlte", rebuilt the whale way (2026-12-21, docs/WAL_REZEPT.md): one shot per
// sentence, cameras that land on the key word, drawn arms, bright colours (CodeShort's wal look). Shots not yet
// rebuilt still play their place's old camera flight.
import React from "react";
import mix from "../../../projects/rattenschwanz/audio/mix.wav";
import { CodeShort, OwnSet } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, XF, PLACE_OF, words } from "./shots";
import { GasseWorld, hookDof, strasseFlight, pestFlight } from "./gasse";
import { QuerWorld, querFlight, faengerFlight } from "./quer";
import { AmtWorld, amtFlight, endeFlight } from "./amt";
import { FarmWorld, farmFlight } from "./farm";
import { MODELS } from "./look";

const PLACE: Record<number, OwnSet> = {
  1: { key: "hook", make: (kit) => new GasseWorld("hook", kit), dof: hookDof },
  2: { key: "quer", make: (kit) => new QuerWorld("quer", kit), dof: (_i, f) => querFlight.dof(f) },
  3: { key: "faenger", make: (kit) => new QuerWorld("faenger", kit), dof: (_i, f) => faengerFlight.dof(f) },
  4: { key: "amt", make: (kit) => new AmtWorld("amt", kit), dof: (_i, f) => amtFlight.dof(f) },
  5: { key: "strasse", make: (kit) => new GasseWorld("strasse", kit), dof: (_i, f) => strasseFlight.dof(f) },
  6: { key: "farm", make: (kit) => new FarmWorld(kit), dof: (_i, f) => farmFlight.dof(f) },
  7: { key: "ende", make: (kit) => new AmtWorld("ende", kit), dof: (_i, f) => endeFlight.dof(f) },
  8: { key: "pest", make: (kit) => new GasseWorld("pest", kit), dof: (_i, f) => pestFlight.dof(f) },
};
const SETS: Record<number, OwnSet> = Object.fromEntries(PSHOTS.map((s) => [s.id, PLACE[PLACE_OF[s.id - 1]]]));
export const RATTENWAL_FRAMES = TOTAL;
export const RattenwalShort: React.FC = () => <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" models={MODELS} wal />;
