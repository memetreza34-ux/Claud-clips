// Zwölf Einzelbilder: sechs Motive, je einmal als Karte (k) und einmal mit räumlichem Körper (r). Nur über bilder.mjs rechnen.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { CodeShort } from "../../src/lib/CodeShort";
import { BILD, LOOK, MOTIVE, SETS, SETS3D, SHOTS } from "./plan";
const STUMM = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const zeige = (sets: typeof SETS): React.FC => () => <CodeShort shots={SHOTS} sets={sets} look={LOOK} audio={STUMM} words={[]} captions="none" />;
const Karte = zeige(SETS), Raum = zeige(SETS3D);
registerRoot(() => <>{([["k", Karte], ["r", Raum]] as const).map(([id, C]) => <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={BILD(MOTIVE.length)} />)}</>);
