// "Der Große Gestank von London" (short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/gestank/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, beat, words } from "./shots";
import { SETS, XF } from "./sets";

export const GESTANKSHORT_FRAMES = TOTAL;
const FLASHES: number[] = [
  beat(3, "brodeln") - 2,
  beat(8, "Millionen") - 2,
  beat(13, "sauber") - 2,
];

export const GestankShort: React.FC = () => (
  <CodeShort
    shots={PSHOTS}
    sets={SETS}
    xf={XF}
    audio={mix}
    words={words}
    captions="short"
    flashes={FLASHES}
  />
);

/** the same clip with the parliament shots rendered in Blender (scripts/blender/README.md); draft: every 2nd frame */
const PLATE = { dir: "blender/gestank", step: 2 };
export const GestankBlenderShort: React.FC = () => (
  <CodeShort
    shots={PSHOTS}
    sets={SETS}
    xf={XF}
    audio={mix}
    words={words}
    captions="short"
    flashes={FLASHES}
    plates={{ 5: PLATE, 7: PLATE, 14: PLATE }}
  />
);
