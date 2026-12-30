// Untertitel neuer Clips: Poppins ExtraBold aus public/schrift, Aufteilung aus untertitel.ts. Regeln: docs/UNTERTITEL.md
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SATZ, groesse, gruppen, spannen } from "./untertitel";

export const SCHRIFT = "ClipSchrift";
let laedt: Promise<void> | undefined;
/** einmal je Seite. Fehlt die Datei, bricht der Render ab, statt still eine andere Schrift zu nehmen */
const laden = () => (laedt ??= new FontFace(SCHRIFT, `url(${staticFile("schrift/Poppins-ExtraBold.otf")})`).load().then((s) => { (document.fonts as unknown as { add: (f: FontFace) => void }).add(s); }));

export const Untertitel: React.FC<{ words: { w: string; s: number; e: number }[]; mode?: "short" | "long"; halten: number; schreibweise?: Record<string, string> }> = ({ words, mode = "short", halten, schreibweise }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), kurz = mode === "short", [h] = useState(() => delayRender("Schrift der Untertitel")), [da, setDa] = useState(false);
  useEffect(() => { laden().then(() => { setDa(true); continueRender(h); }, (e) => cancelRender(e)); }, [h]);
  const spans = useMemo(() => (kurz ? gruppen(words, halten, schreibweise) : spannen(words, "long", halten)), [words, kurz, halten, schreibweise]);
  const jetzt = spans.find((s) => f >= s.a && f < s.b), m = kurz ? width / 1080 : height / 1080;
  if (!jetzt || !da) return null;
  const g = (kurz ? groesse(jetzt.w) : 50) * m;
  return (
    <AbsoluteFill>
      {/* feste Zeilenhöhe: auch kleinere Wörter sitzen auf derselben Mitte. Der weiche Schatten trennt weiße Schrift von hellem Wasser und Schaum */}
      <div style={{ position: "absolute", left: 0, right: 0, top: kurz ? "77.5%" : "89%", transform: "translateY(-50%)", display: "flex", justifyContent: "center" }}>
        <div style={{ maxWidth: kurz ? undefined : "76%", textAlign: "center", textWrap: "balance", whiteSpace: kurz ? "nowrap" : "normal", lineHeight: 1.15, fontFamily: SCHRIFT, fontWeight: 800, fontSize: g, color: "#ffffff",
          WebkitTextStroke: `${(kurz ? SATZ.rand : 9) * m}px #120c16`, paintOrder: "stroke fill", filter: `drop-shadow(0 ${3 * m}px ${5 * m}px rgba(18,12,22,.45))` }}>{jetzt.w}</div>
      </div>
    </AbsoluteFill>
  );
};
