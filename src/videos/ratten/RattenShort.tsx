// "Mehr Geld für weniger Ratten" (v2, short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/ratten/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, beat, words } from "./shots";
import { SETS, XF } from "./sets";

export const RATTENSHORT_FRAMES = TOTAL;
const FLASHES: number[] = [
  beat(4, "Ratte") - 2,
  beat(6, "zwanzigtausend") - 2,
  beat(13, "stoppen") - 2,
];

export const RattenShort: React.FC = () => (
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
