// A/B-Vergleich der Figurenbewegung: zwei halbhohe Bilder, der Film setzt sie übereinander (film.mjs)
import React from "react";
import { AbsoluteFill, Composition, registerRoot, staticFile } from "remotion";
import { CodeShort } from "../../src/lib/CodeShort";
import { fassung } from "./paar";
const bau = (neu: boolean, text: string) => { const { SHOTS, SETS, LOOK, T } = fassung(neu); const C: React.FC = () => <AbsoluteFill><CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={staticFile("mikrotest.wav")} words={[]} captions="none" /><div style={{ position: "absolute", left: 28, top: 24, padding: "8px 20px", background: "#241726", color: "#fff", font: "700 38px Helvetica, Arial, sans-serif", borderRadius: 8 }}>{text}</div></AbsoluteFill>; return { C, n: T.TOTAL }; };
const A = bau(false, "A  vorher"), B = bau(true, "B  nachher");
registerRoot(() => <><Composition id="A" component={A.C} durationInFrames={A.n} fps={30} width={1080} height={960} /><Composition id="B" component={B.C} durationInFrames={B.n} fps={30} width={1080} height={960} /></>);
