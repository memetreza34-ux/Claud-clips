// "Toast, erste 13 Sekunden auf Ricks Art" (probe, 1080x1920): two sets, one camera flight each, match dissolve.
import React from "react";
import mix from "../../../projects/toastprobe/audio/mix.wav";
import { CodeShort, OwnSet } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, XF, words } from "./shots";
import { StageWorld, stageFlight } from "./stage";
import { KitchenWorld, kitchenFlight } from "./kitchen";

const SETS: Record<number, OwnSet> = {
  1: { key: "stage", make: () => new StageWorld(), dof: (_i, f) => stageFlight.dof(f) },
  2: { key: "kitchen", make: () => new KitchenWorld(), dof: (_i, f) => kitchenFlight.dof(f) },
};
export const TOASTPROBESHORT_FRAMES = TOTAL;
export const ToastprobeShort: React.FC = () => <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" />;
