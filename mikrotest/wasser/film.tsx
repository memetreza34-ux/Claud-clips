// Wassertest als Film: EINSTIEG=mikrotest/wasser/film.tsx ZIEL=out/wasser/wasser_bewegung.mp4 node mikrotest/film.mjs   Stumm, nur nach Freigabe (docs/WASSER.md)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CodeShort } from "../../src/lib/CodeShort";
import { regie } from "../../src/lib/regie";
import type { ShotRow } from "../../src/lib/room";
import { librarySets } from "../../src/sets/clip";
import type { Plan } from "../../src/sets/place";
import json from "./shots_film.json";
const STILL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const plan = json as unknown as Plan, T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[], { SETS, LOOK } = librarySets(plan, T as never, SHOTS);
const Probe: React.FC = () => <CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={STILL} words={[]} captions="none" />;
registerRoot(() => <Composition id="P" component={Probe} durationInFrames={T.TOTAL} fps={30} width={1080} height={1920} />);
