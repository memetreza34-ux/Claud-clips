// "Der See mit dem Stöpsel" (short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/peigneur/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { BLENDEN, PSHOTS, SCHREIBWEISE, TOTAL, spoken } from "./shots";
import { LOOK, SETS } from "./sets";

export const PEIGNEURSHORT_FRAMES = TOTAL;
/** frames of white flashes (big hits) and of the orange afterglow; fill in from the shot plan */
const FLASHES: number[] = [];
export const PeigneurShort: React.FC = () => (
  <CodeShort shots={PSHOTS} sets={SETS} look={LOOK} blenden={BLENDEN} schreibweise={SCHREIBWEISE} audio={mix} words={spoken} captions="short" flashes={FLASHES} />
);
