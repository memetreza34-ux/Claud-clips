// Character cards of the parliament shot as transparent PNGs (one card per frame), for the Blender look test
// (scripts/blender/parliament.py). Each frame draws one figure at 2x the 600x1000 design canvas, soles at y = 1950.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, FrontOpts, Outfit } from "../pigeon/toon";
import { MP, MP_ALT } from "./draw";

type CardDef = { name: string; o: Outfit; fo: FrontOpts };
export const CARDS: CardDef[] = [
  { name: "mp5a", o: MP, fo: { mode: "stand", expr: "laugh", facing: 1, look: 0.4, arms: ["up", "hip"], light: 0, seed: 4 } },
  { name: "mp5b", o: MP_ALT, fo: { mode: "stand", expr: "laugh", facing: -1, look: -0.4, arms: ["up", "wave"], wave: 0.2, light: 0, seed: 9 } },
  { name: "sit0", o: MP_ALT, fo: { mode: "sit", expr: "laugh", look: 0.3, light: 0, seed: 20 } },
  { name: "sit1", o: MP, fo: { mode: "sit", expr: "grin", look: 0.3, light: 0, seed: 21 } },
  { name: "sit2", o: MP_ALT, fo: { mode: "sit", expr: "laugh", look: -0.3, light: 0, seed: 22 } },
  { name: "sit3", o: MP, fo: { mode: "sit", expr: "smile", look: -0.3, light: 0, seed: 23 } },
];

export const GestankCards: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const c = CARDS[Math.min(f, CARDS.length - 1)];
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 1200, 2000);
    g.scale(2, 2);
    bodyFront(new Pen(g), c.o, { headTilt: 0, ...c.fo });
  }, [c]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1200} height={2000} />
    </AbsoluteFill>
  );
};
