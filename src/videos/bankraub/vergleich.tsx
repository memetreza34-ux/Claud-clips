// Sechs freigegebene Vergleichsbilder A/B (docs/PRODUCTION_STANDARD.md 0): dieselbe Szene, nur das Figurendesign wechselt (people.*.schlicht).
//   npx remotion still src/videos/bankraub/vergleich.tsx <A|B> <ziel.png> --frame=80|160|254 --scale=0.5
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CodeShort } from "../../lib/CodeShort";
import { regie } from "../../lib/regie";
import type { ShotRow } from "../../lib/room";
import { librarySets } from "../../sets/clip";
import type { Plan } from "../../sets/place";
import json from "../../../projects/bankraub/vergleich.json";

const STILL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const bau = (schlicht: boolean) => {
  const plan = structuredClone(json) as unknown as Plan; if (schlicht) for (const p of Object.values(plan.people ?? {})) (p as { schlicht?: boolean }).schlicht = true;
  const T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[], { SETS, LOOK } = librarySets(plan, T as never, SHOTS);
  const C: React.FC = () => <CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={STILL} words={[]} captions="none" />; return { C, n: T.TOTAL };
};
const B = { A: bau(false), B: bau(true) };
registerRoot(() => <>{Object.entries(B).map(([id, x]) => <Composition key={id} id={id} component={x.C} durationInFrames={x.n} fps={30} width={1080} height={1920} />)}</>);
