// Nur dieser Clip: render_short.py und stills.mjs packen damit nicht alle alten Clips mit ein.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { BankraubShort, BANKRAUBSHORT_FRAMES } from "./BankraubShort";

registerRoot(() => <Composition id="BankraubShort" component={BankraubShort} durationInFrames={BANKRAUBSHORT_FRAMES} fps={30} width={1080} height={1920} />);
