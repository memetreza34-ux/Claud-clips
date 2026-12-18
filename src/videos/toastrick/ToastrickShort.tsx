// "Toast, ganzer Clip auf Ricks Art" (1080x1920, ~64 s): ten code-built places, one camera flight each.
import React from "react";
import mix from "../../../projects/toastrick/audio/mix.wav";
import { CodeShort, OwnSet } from "../../lib/CodeShort";
import { END, PSHOTS, XF, words } from "./shots";
import { SchoolWorld, schoolFlight, floorFlight } from "./school";
import { BreakfastWorld, breakfastFlight } from "./breakfast";
import { TvWorld, tvFlight } from "./tv";
import { TossWorld, tossFlight } from "./toss";
import { StudyWorld, studyFlight } from "./study";
import { PoolWorld, poolFlight } from "./pool";
import { TableWorld, tableFlight } from "./table";
import { AwardWorld, awardFlight } from "./award";
import { EndWorld, endFlight } from "./end";

const todo: OwnSet = { key: "school", make: () => new SchoolWorld(), dof: (_i, f) => schoolFlight.dof(f) };
const SETS: Record<number, OwnSet> = {
  1: todo, 2: { key: "breakfast", make: () => new BreakfastWorld(), dof: (_i, f) => breakfastFlight.dof(f) }, 3: { key: "tv", make: () => new TvWorld(), dof: (_i, f) => tvFlight.dof(f) }, 4: { key: "toss", make: () => new TossWorld(), dof: (_i, f) => tossFlight.dof(f) }, 5: { key: "study", make: () => new StudyWorld(), dof: (_i, f) => studyFlight.dof(f) }, 6: { key: "pool", make: () => new PoolWorld(), dof: (_i, f) => poolFlight.dof(f) }, 7: { key: "table", make: () => new TableWorld(), dof: (_i, f) => tableFlight.dof(f) }, 8: { key: "award", make: () => new AwardWorld(), dof: (_i, f) => awardFlight.dof(f) },
  9: { key: "school2", make: () => new SchoolWorld(true), dof: (_i, f) => floorFlight.dof(f) }, 10: { key: "end", make: () => new EndWorld(), dof: (_i, f) => endFlight.dof(f) },
};
export const TOASTRICKSHORT_FRAMES = END;
export const ToastrickShort: React.FC = () => <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" />;
