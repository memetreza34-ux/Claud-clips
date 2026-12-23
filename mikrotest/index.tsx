import React from "react";
import { Composition, registerRoot, staticFile } from "remotion";
import { CodeShort } from "../src/lib/CodeShort";
import { LOOK, SETS, SHOTS, T } from "./plan";
const Probe: React.FC = () => <CodeShort shots={SHOTS} sets={SETS} look={LOOK} blenden={T.BLENDEN} audio={staticFile("mikrotest.wav")} words={[]} captions="none" />;
registerRoot(() => <Composition id="P" component={Probe} durationInFrames={T.TOTAL} fps={30} width={1080} height={1920} />);
