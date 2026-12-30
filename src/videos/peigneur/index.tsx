// Nur dieser Clip: render_short.py und stills.mjs packen damit nicht alle alten Clips mit ein.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { PeigneurShort, PEIGNEURSHORT_FRAMES } from "./PeigneurShort";

registerRoot(() => <Composition id="PeigneurShort" component={PeigneurShort} durationInFrames={PEIGNEURSHORT_FRAMES} fps={30} width={1080} height={1920} />);
