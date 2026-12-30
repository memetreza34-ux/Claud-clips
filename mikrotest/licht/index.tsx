// Verdrahtung für die zwei freigegebenen Lichtbilder (docs/LICHT.md 8): Handlung aus mikrotest/figur, nur Licht und Kamera anders. Kein Ton: die Tonspur ist eine leere Datei im Text
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CodeShort } from "../../src/lib/CodeShort";
import { regie } from "../../src/lib/regie";
import type { ShotRow } from "../../src/lib/room";
import { librarySets } from "../../src/sets/clip";
import type { Plan } from "../../src/sets/place";
import json from "../figur/shots.json";
const STILL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const bau = (light: "day" | "night", look: string) => {
  const plan = JSON.parse(JSON.stringify(json)) as Plan & { look: string }; plan.look = look; plan.shots[0].light = light; (plan.shots[0] as unknown as { kamera: unknown }).kamera = [{ von: { pos: [0.1, 1.45, 2.4], look: [-0.12, 0.98, -0.95], fov: 52, blur: 2 } }];
  const T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[], { SETS, LOOK } = librarySets(plan, T as never, SHOTS);
  const C: React.FC = () => <CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={STILL} words={[]} captions="none" />; return { C, n: T.TOTAL };
};
const A = bau("day", "wal"), B = bau("night", "lampen");
registerRoot(() => <><Composition id="tag" component={A.C} durationInFrames={A.n} fps={30} width={1080} height={1920} /><Composition id="nacht" component={B.C} durationInFrames={B.n} fps={30} width={1080} height={1920} /></>);
