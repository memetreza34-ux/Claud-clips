// "Die Brücke, die sich selbst zerriss" (short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/gertie/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, words } from "./shots";
import { SETS, XF } from "./sets";

export const GERTIESHORT_FRAMES = TOTAL;
/** frames of white flashes (big hits) and of the orange afterglow; fill in from the shot plan */
const FLASHES: number[] = [];
export const GertieShort: React.FC = () => (
  <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" flashes={FLASHES} />
);
