// Wann welche Einstellung zu sehen ist. Reine Rechnung, benutzt von CodeShort.tsx und scripts/export_shots.mjs.
import type { Shot } from "./timing";

/** feste Überblendung alter Clips (Prop `xf`) und Vorlauf, in dem eine geblendete Einstellung unsichtbar mitläuft */
export const FADE = 8, PRE = 10;
type S = Pick<Shot, "id" | "a" | "b">;
/** von: ab hier geladen, blende: Länge der Blende davor (0 = harter Schnitt). Sichtbar ist [a - blende, b). */
export type Fenster = S & { von: number; blende: number };
export const fenster = (shots: S[], blende: (id: number) => number): Fenster[] =>
  shots.map(({ id, a, b }) => { const d = blende(id); return { id, a, b, blende: d, von: Math.max(0, a - (d ? d + PRE : 0)) }; });
/** 0 bis 1; die ältere Einstellung liegt darunter und bleibt voll sichtbar, deshalb gibt es keine Lücke */
export const deckkraft = (w: Fenster, f: number) => (w.blende ? Math.max(0, Math.min(1, (f - (w.a - w.blende) + 1) / (w.blende + 1))) : f >= w.a ? 1 : 0);

/** Einstellungen, die ohne Blende im selben Ort aufeinander folgen, teilen sich eine Bühne: Der Kamerawechsel baut nichts neu auf (Q-16). */
export const laeufe = (w: Fenster[], ort: (id: number) => unknown): Fenster[][] =>
  w.reduce<Fenster[][]>((out, x) => { const l = out[out.length - 1]; if (l && !x.blende && ort(l[0].id) === ort(x.id)) l.push(x); else out.push([x]); return out; }, []);
/** Einstellung eines Laufs auf Bild f; vor dem Beginn (Blende) schon die erste */
export const aktuell = (lauf: Fenster[], f: number) => { let i = 0; while (i + 1 < lauf.length && f >= lauf[i + 1].a) i++; return lauf[i]; };
