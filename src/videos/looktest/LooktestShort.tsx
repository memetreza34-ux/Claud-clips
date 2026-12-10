// "Stil-Test 15s" (short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/looktest/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { PSHOTS, TOTAL, words } from "./shots";
import { SETS, XF } from "./sets";

export const LOOKTESTSHORT_FRAMES = TOTAL;
/** white impact flash on vault marble breach ("mitten" at f=406) */
const FLASHES: number[] = [406];
export const LooktestShort: React.FC = () => (
  <CodeShort shots={PSHOTS} sets={SETS} xf={XF} audio={mix} words={words} captions="short" flashes={FLASHES} />
);
