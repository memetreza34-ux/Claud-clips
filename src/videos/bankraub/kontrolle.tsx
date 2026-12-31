// Vier freigegebene Kontrollbilder (docs/PRODUCTION_STANDARD.md 0): dieselben Orte, Figuren und derselbe Bildweg wie später im Film.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CodeShort } from "../../lib/CodeShort";
import { regie } from "../../lib/regie";
import type { ShotRow } from "../../lib/room";
import { librarySets } from "../../sets/clip";
import type { Plan } from "../../sets/place";
import a from "../../../projects/bankraub/kontrollbild_a.json";
import b from "../../../projects/bankraub/kontrollbild_b.json";
import c from "../../../projects/bankraub/kontrollbild_c.json";
import d from "../../../projects/bankraub/kontrollbild_d.json";

const STILL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const bau = (json: unknown) => {
  const plan = json as Plan, T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[], { SETS, LOOK } = librarySets(plan, T as never, SHOTS);
  const C: React.FC = () => <CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={STILL} words={[]} captions="none" />; return { C, n: T.TOTAL };
};
const B = { a: bau(a), b: bau(b), c: bau(c), d: bau(d) };
registerRoot(() => <>{Object.entries(B).map(([id, x]) => <Composition key={id} id={id} component={x.C} durationInFrames={x.n} fps={30} width={1080} height={1920} />)}</>);
