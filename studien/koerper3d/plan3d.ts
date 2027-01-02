// derselbe Plan mit räumlichem Körper, für Skizze und Prüfung
export { BILD, LOOK, MOTIVE, SHOTS, T, plan, SETS3D as SETS } from "./plan";
export { LEINWAND } from "./buehne";
export { HINTEN } from "./material";
import type { Figurlicht } from "../../src/lib/figurlicht";
import type { Welt } from "./buehne";
import { imRaum } from "../../src/lib/spiel"; import { gelenke } from "../../src/lib/figur"; import { auftritt, fertig } from "../../src/sets/auftritt";
/** Zusatzlicht der Figur wie in der Engine */
export const licht = (w: Welt, id: number, f: number): Figurlicht => { const q = w.quelle(id), S = auftritt(w, q, f), K = S.koerper[0], h = fertig(w, q, f, S, K, w.kamera); return w.figurLicht(id, K.c, w.people[K.wer] as never, imRaum(K.pos, K.k, w.kamera, gelenke(h).kopf))!; };
/** Raumpunkt eines Dings, zum Prüfen der Hand */
export const ziel = (w: Welt, id: number, f: number, wo: string) => auftritt(w, w.quelle(id), f).ort(wo);
