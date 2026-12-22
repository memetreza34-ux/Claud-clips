// "Warum Hanoi für Rattenschwänze bezahlte" (1080x1920, ~57 s): four code-built places, eight camera flights.
import React from "react";
import mix from "../../../projects/rattenschwanz/audio/mix.wav";
import { CodeShort, OwnSet } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, XF, words } from "./shots";
import { GasseWorld, hookFlight, strasseFlight, pestFlight } from "./gasse";
import { QuerWorld, querFlight, faengerFlight } from "./quer";
import { AmtWorld, amtFlight, endeFlight } from "./amt";
import { FarmWorld, farmFlight } from "./farm";
import { MODELS } from "./look";

const SETS: Record<number, OwnSet> = {
  1: { key: "hook", make: (kit) => new GasseWorld("hook", kit), dof: (_i, f) => hookFlight.dof(f) },
  2: { key: "quer", make: (kit) => new QuerWorld("quer", kit), dof: (_i, f) => querFlight.dof(f) },
  3: { key: "faenger", make: (kit) => new QuerWorld("faenger", kit), dof: (_i, f) => faengerFlight.dof(f) },
  4: { key: "amt", make: (kit) => new AmtWorld("amt", kit), dof: (_i, f) => amtFlight.dof(f) },
  5: { key: "strasse", make: (kit) => new GasseWorld("strasse", kit), dof: (_i, f) => strasseFlight.dof(f) },
  6: { key: "farm", make: (kit) => new FarmWorld(kit), dof: (_i, f) => farmFlight.dof(f) },
  7: { key: "ende", make: (kit) => new AmtWorld("ende", kit), dof: (_i, f) => endeFlight.dof(f) },
  8: { key: "pest", make: (kit) => new GasseWorld("pest", kit), dof: (_i, f) => pestFlight.dof(f) },
};
export const RATTENSCHWANZSHORT_FRAMES = TOTAL;
export const RattenschwanzShort: React.FC = () => <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" models={MODELS} />;
/** look probe 2026-12-21: same clip in the whale look */
export const RattenschwanzWal: React.FC = () => <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" models={MODELS} wal />;
