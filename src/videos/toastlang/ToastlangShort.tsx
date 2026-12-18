// "Warum Toast auf die Butter fällt (lang)" (short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/toastlang/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, words } from "./shots";
import { SETS, XF } from "./sets";

export const TOASTLANGSHORT_FRAMES = TOTAL;
/** frames of white flashes (big hits) and of the orange afterglow; fill in from the shot plan */
const FLASHES: number[] = [];
export const ToastlangShort: React.FC = () => (
  <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" flashes={FLASHES} />
);
