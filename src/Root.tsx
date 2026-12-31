import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { PigeonShort, PIGEON_FRAMES } from "./videos/pigeon/Pigeon";
import { BatsShort, BATS_FRAMES } from "./videos/bats/Bats";
import { Bats3DShort, BATS3D_FRAMES } from "./videos/bats3d/Bats3D";
import { CastSheet } from "./videos/bats3d/CastSheet";
import { BatsPShort, BATSP_FRAMES } from "./videos/batsp/BatsP";
import { WhaleShort, WHALE_FRAMES } from "./videos/whale/Whale";
import { WhaleCodeShort, WHALECODE_FRAMES } from "./videos/whalecode/WhaleCode";
import { WhaleFullShort, WHALEFULL_FRAMES } from "./videos/whalefull/WhaleFull";
import { RattenShort, RATTENSHORT_FRAMES } from "./videos/ratten/RattenShort";
import { GestankShort, GestankBlenderShort, GESTANKSHORT_FRAMES } from "./videos/gestank/GestankShort";
import { GestankCards, CARDS as GESTANK_CARDS } from "./videos/gestank/Cards";
import { GestankExport } from "./videos/gestank/Export";
import { MilleniumShort, MILLENIUMSHORT_FRAMES } from "./videos/millenium/MilleniumShort";
import { LooktestShort, LOOKTESTSHORT_FRAMES } from "./videos/looktest/LooktestShort";
import { BibtestShort, BIBTESTSHORT_FRAMES } from "./videos/bibtest/BibtestShort";
import { GertieShort, GERTIESHORT_FRAMES } from "./videos/gertie/GertieShort";
import { GertieExport } from "./videos/gertie/Export";
import { ToastShort, TOASTSHORT_FRAMES } from "./videos/toast/ToastShort";
import { ToastExport } from "./videos/toast/Export";
import { KprobeExport } from "./videos/kprobe/Export";
import { KprobeShort, KPROBESHORT_FRAMES } from "./videos/kprobe/KprobeShort";
import { ToastlangExport } from "./videos/toastlang/Export";
import { ToastlangShort, TOASTLANGSHORT_FRAMES } from "./videos/toastlang/ToastlangShort";
import { ToastprobeShort, TOASTPROBESHORT_FRAMES } from "./videos/toastprobe/ToastprobeShort";
import { ToastrickShort, TOASTRICKSHORT_FRAMES } from "./videos/toastrick/ToastrickShort";
import { RattenschwanzShort, RattenschwanzWal, RATTENSCHWANZSHORT_FRAMES } from "./videos/rattenschwanz/RattenschwanzShort";
import { RattenwalShort, RATTENWAL_FRAMES } from "./videos/rattenwal/RattenwalShort";
import { PeigneurShort, PEIGNEURSHORT_FRAMES } from "./videos/peigneur/PeigneurShort";
import { BankraubShort, BANKRAUBSHORT_FRAMES } from "./videos/bankraub/BankraubShort";

export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BatsShort" component={BatsShort} durationInFrames={BATS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bats3DShort" component={Bats3DShort} durationInFrames={BATS3D_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BatsPShort" component={BatsPShort} durationInFrames={BATSP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BatsCast" component={CastSheet} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="WhaleShort" component={WhaleShort} durationInFrames={WHALE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WhaleCodeShort" component={WhaleCodeShort} durationInFrames={WHALECODE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WhaleFullShort" component={WhaleFullShort} durationInFrames={WHALEFULL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PigeonShort" component={PigeonShort} durationInFrames={PIGEON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RattenShort" component={RattenShort} durationInFrames={RATTENSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GestankCards" component={GestankCards} durationInFrames={GESTANK_CARDS.length} fps={30} width={1200} height={2000} />
    <Composition id="GestankExport" component={GestankExport} durationInFrames={1} fps={30} width={16} height={16} defaultProps={{ only: [5, 7, 14] }} />
    <Composition id="GestankBlenderShort" component={GestankBlenderShort} durationInFrames={GESTANKSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GestankShort" component={GestankShort} durationInFrames={GESTANKSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MilleniumShort" component={MilleniumShort} durationInFrames={MILLENIUMSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LooktestShort" component={LooktestShort} durationInFrames={LOOKTESTSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BibtestShort" component={BibtestShort} durationInFrames={BIBTESTSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GertieShort" component={GertieShort} durationInFrames={GERTIESHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GertieExport" component={GertieExport} durationInFrames={1} fps={30} width={16} height={16} defaultProps={{ only: [1, 7] }} />
    <Composition id="ToastShort" component={ToastShort} durationInFrames={TOASTSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ToastExport" component={ToastExport} durationInFrames={1} fps={30} width={16} height={16} defaultProps={{ only: [1, 2, 3, 4] }} />
    <Composition id="KprobeShort" component={KprobeShort} durationInFrames={KPROBESHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KprobeExport" component={KprobeExport} durationInFrames={1} fps={30} width={16} height={16} defaultProps={{ only: [1] }} />
    <Composition id="ToastlangShort" component={ToastlangShort} durationInFrames={TOASTLANGSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ToastlangExport" component={ToastlangExport} durationInFrames={1} fps={30} width={16} height={16} defaultProps={{ only: [1] }} />
    <Composition id="ToastrickShort" component={ToastrickShort} durationInFrames={TOASTRICKSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ToastprobeShort" component={ToastprobeShort} durationInFrames={TOASTPROBESHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RattenschwanzShort" component={RattenschwanzShort} durationInFrames={RATTENSCHWANZSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RattenschwanzWal" component={RattenschwanzWal} durationInFrames={RATTENSCHWANZSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RattenwalShort" component={RattenwalShort} durationInFrames={RATTENWAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PeigneurShort" component={PeigneurShort} durationInFrames={PEIGNEURSHORT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BankraubShort" component={BankraubShort} durationInFrames={BANKRAUBSHORT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
