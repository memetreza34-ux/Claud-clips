// Captions from words.json. "short": one word at a time, white bold with a black outline, at 75 % of the height
// (safely above bottom UI, below mid-frame action). "long": a subtitle line of up to 7 words at the bottom, for 16:9 long videos.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { spannen } from "./untertitel";

type Word = { w: string; s: number; e: number };

export const Captions: React.FC<{ words: Word[]; mode?: "short" | "long"; /** s nach dem Wortende, siehe untertitel.ts */ halten?: number }> = ({ words, mode = "short", halten }) => {
  const f = useCurrentFrame();
  const spans = useMemo(() => spannen(words, mode, halten), [words, mode, halten]);
  const cur = spans.find((s) => f >= s.a && f < s.b);
  if (!cur) return null;
  const short = mode === "short";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div style={{ position: "absolute", top: short ? "75%" : "86%", maxWidth: short ? undefined : "80%", textAlign: "center",
        fontFamily: "Arial, Helvetica, sans-serif", fontWeight: 700, fontSize: short ? Math.min(76, Math.floor(1700 / Math.max(1, cur.w.length))) : 54,  /* long words shrink to fit */ color: "#ffffff",
        WebkitTextStroke: short ? "11px #000000" : "8px #000000", paintOrder: "stroke fill", whiteSpace: short ? "nowrap" : "normal", lineHeight: 1.15 }}>
        {cur.w}
      </div>
    </AbsoluteFill>
  );
};
