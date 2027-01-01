// Variante E: dieselben drei Situationen, Kamera, Räume und Lichter wie im Bewegungstest C, nur andere Figuren. Nur Standbilder (docs/PRODUCTION_STANDARD.md 0)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CodeShort } from "../../lib/CodeShort";
import { regie } from "../../lib/regie";
import type { ShotRow } from "../../lib/room";
import { librarySets } from "../../sets/clip";
import type { Plan } from "../../sets/place";
import json from "../../../projects/variante_e/shots.json";

const STILL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const plan = json as unknown as Plan, T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[], { SETS, LOOK } = librarySets(plan, T as never, SHOTS);
const C: React.FC = () => <CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={STILL} words={[]} captions="none" />;
registerRoot(() => <Composition id="VarianteE" component={C} durationInFrames={T.TOTAL} fps={30} width={1080} height={1920} />);
