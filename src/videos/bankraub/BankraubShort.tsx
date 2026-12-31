// "Der Bankraub im Radio" (short, 1080x1920), built entirely in code on src/lib/CodeShort.tsx.
import React from "react";
import mix from "../../../projects/bankraub/audio/mix.wav";
import { CodeShort } from "../../lib/CodeShort";
import { BLENDEN, PSHOTS, SCHREIBWEISE, TOTAL, spoken } from "./shots";
import { LOOK, SETS } from "./sets";

export const BANKRAUBSHORT_FRAMES = TOTAL;
/** frames of white flashes (big hits) and of the orange afterglow; fill in from the shot plan */
const FLASHES: number[] = [];
export const BankraubShort: React.FC = () => (
  <CodeShort shots={PSHOTS} sets={SETS} look={LOOK} blenden={BLENDEN} schreibweise={SCHREIBWEISE} audio={mix} words={spoken} captions="short" flashes={FLASHES} />
);
