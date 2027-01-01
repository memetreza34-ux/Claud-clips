// Stellt die spielende Figur (figur.ts) in den Raum. Die Figur ist eine Karte, die zur Kamera schaut. Ziele für Hand und Blick
// liegen im Raum und werden durch die Kamera auf diese Karte gerechnet. Ein greifender Arm bekommt eigene Karten in der Tiefe
// des Gegenstands: Handfläche dahinter, Finger davor. So umschließt die Hand das Ding wirklich, aus jeder Kamera.
import * as THREE from "three";
import { Actor, SU, type Req } from "../videos/pigeon/cast";
import { figurShade } from "../videos/pigeon/cardshade";
import type { Pen } from "../videos/pigeon/toon";
import { ARMLAENGE, GRIFFE, MIENEN, STAND, gelenke, zeichneFigur, zwischen, type Anzug, type Hand, type Haltung, type Lage, type Miene, type P2 } from "./figur";
import { REFLEX, antwort, atem, blinzeln, feder, holMass, lidschlag, standbein, type Fuehrung, type Teil } from "./schauspiel";
import type { V3 } from "./room";
import type { Figurlicht } from "./figurlicht";
import { REQUISITEN, requisitPunkt, type RequisitPlan } from "../sets/requisiten";

/** Ziel im Raum: Koordinaten oder Name eines Punktes, z.B. "tasse.henkel" */
export type Ziel = V3 | string;
export type HandPlan = Partial<Hand> & { an?: Ziel; /** Punkt am gehaltenen Ding, der `an` treffen soll: "schluesselbund.bart" */ mit?: string };
export type HaltungPlan = Partial<Omit<Haltung, "miene" | "links" | "rechts" | "kopf" | "blick" | "trage">> & { trage?: Partial<Haltung["trage"]>; kopf?: Partial<Haltung["kopf"]>; miene?: keyof typeof MIENEN | Miene; blick?: P2 | { an: Ziel }; links?: HandPlan; rechts?: HandPlan };
export type FigurPlatz = { /** Zusatzlicht, nur mit "figuren": "C" */ zusatzlicht?: Figurlicht; name: string; anzug: Anzug; pos: V3; scale: number; haltung: Haltung; seed: number; licht: number; /** Raumpunkte, an denen eine Hand liegt */ anker: { links?: V3; rechts?: V3 }; /** vorderster Fuß: So weit vorn steht die Körperkarte */ vorn?: V3 };

const KARTE = { x: -200, y: -100, w: 1000, h: 1100 };
/** Sitzende strecken die Füße nach vorn und damit im Bild nach unten: Ihre Karte ist länger, sonst fehlen die Schuhe */
export const kartenHoehe = (F: Pick<FigurPlatz, "haltung">) => (F.haltung.sitz ? KARTE.h + 180 : KARTE.h);
const flaeche = (h: number) => { const g = new THREE.PlaneGeometry(KARTE.w * SU, h * SU); g.translate((KARTE.x + KARTE.w / 2 - 300) * SU, (975 - KARTE.y - h / 2) * SU, 0); return g; }, GEO = flaeche(KARTE.h), GEO_SITZ = flaeche(KARTE.h + 180);
/** Tiefenabstand der Handfläche hinter und der Finger vor dem Griffpunkt, in Metern */
/** Lichtkante: beginnt hinter der Kontur und ist so breit, Zeichenmaße */
const KANTE = [7, 14];
const HINTER = 0.022, VOR = 0.03;

/** Karte einer Figur: Standpunkt, Richtung zur Kamera, rechts im Bild */
const lageVon = (pos: V3, cam: THREE.Vector3) => { const w = Math.atan2(cam.x - pos[0], cam.z - pos[2]); return { w, n: new THREE.Vector3(Math.sin(w), 0, Math.cos(w)), r: new THREE.Vector3(Math.cos(w), 0, -Math.sin(w)), P: new THREE.Vector3(...pos) }; };
/** Raumpunkt durch die Kamera auf die Karte: dort gezeichnet liegt er im Bild genau auf dem Raumpunkt */
export const aufKarte = (pos: V3, scale: number, cam: THREE.Vector3, X: V3): P2 => {
  const { n, r, P } = lageVon(pos, cam), d = new THREE.Vector3(...X).sub(cam), t = P.clone().sub(cam).dot(n) / d.dot(n), Y = d.multiplyScalar(t).add(cam).sub(P);
  return [300 + Y.dot(r) / (SU * scale), 975 - Y.y / (SU * scale)];
};
/** wie weit der Raumpunkt vor der Karte liegt, so dass imRaum(aufKarte(X), vorKarte(X)) wieder X ist */
export const vorKarte = (pos: V3, scale: number, cam: THREE.Vector3, X: V3) => imRaum(pos, scale, cam, aufKarte(pos, scale, cam, X)).distanceTo(cam) - cam.distanceTo(new THREE.Vector3(...X));
/** Gegenrichtung: gezeichneter Punkt in den Raum, `vor` Meter näher an der Kamera, im Bild an derselben Stelle */
export const imRaum = (pos: V3, scale: number, cam: THREE.Vector3, [x, y]: P2, vor = 0): THREE.Vector3 => {
  const { r, P } = lageVon(pos, cam), Y = P.addScaledVector(r, (x - 300) * SU * scale); Y.y += (975 - y) * SU * scale; const d = cam.clone().sub(Y); return Y.addScaledVector(d, vor / d.length());
};
/** Plan zu vollständiger Haltung; `karte` rechnet Raumziele um (ohne Kamera, z.B. im Prüfer, bleiben sie weg) */
/** `mit` = Punkt am gehaltenen Ding, der das Ziel treffen soll; die Hand weicht dann um diesen Hebel aus */
export type Karte = (z: Ziel, mit?: string, finger?: number) => P2 | [number, number, number];
export const blickZu = (z: readonly number[], k: P2): P2 => { const d: P2 = [z[0] - k[0], z[1] - k[1]], l = Math.hypot(...d) || 1, st = Math.min(1, l / 170); return [(d[0] / l) * st, (d[1] / l) * st]; };
export const haltungAus = (h: HaltungPlan, karte?: Karte): Haltung => {
  const hand = (z: HandPlan | undefined, s: Hand): Hand => { const { an, mit, ...rest } = z ?? {}; return { ...s, ...rest, ...(an !== undefined && karte ? ((k) => ({ zu: [k[0], k[1]] as P2, vor: k[2] ?? 0 }))(karte(an, mit, rest.finger ?? s.finger)) : {}) }; };
  const { miene, blick, kopf, links, rechts, trage: _t, ...alle } = h, rest = Object.fromEntries(Object.entries(alle).filter(([, x]) => x !== undefined)), H: Haltung = { ...STAND, ...rest, kopf: { ...STAND.kopf, ...kopf }, trage: { ...STAND.trage, ...h.trage }, miene: typeof miene === "string" ? MIENEN[miene] : miene ?? STAND.miene, links: hand(links, STAND.links), rechts: hand(rechts, STAND.rechts), blick: [0, 0] };
  if (Array.isArray(blick)) H.blick = blick as P2;
  else if (blick && karte) H.blick = blickZu(karte(blick.an), gelenke(H).kopf);
  return H;
};
export { zwischen };
/** Schritte einer Haltung in zeitlicher Folge: was sich ändert und wie weit (u). Der erste ist der Anfang. */
export type Stufe = { neu: HaltungPlan; u: number; t: number; /** natürliche Bewegung (schauspiel.ts); fehlt sie, gilt der alte weiche Übergang */ natur?: Natur };
export type Natur = { /** Bilder seit dem Ereignis, Dauer im Plan */ seit: number; dauer: number; fuehrt: Fuehrung; hol?: number; /** bewusster Stillstand danach */ still: boolean; /** Verlauf im Plan vorgegeben: nicht anfassen */ fest: boolean; /** Bildnummer und Eigenart der Figur, für Atem, Standbein, Blinzeln */ f: number; seed: number; /** Körperspannung, 1 = normal */ spannung?: number };
const TEIL: Partial<Record<keyof HaltungPlan, Teil>> = { dreh: "rumpf", beuge: "rumpf", rund: "rumpf", neige: "rumpf", schub: "becken", schulter: "schulter", becken: "becken", kopf: "kopf", blick: "augen", links: "hand", rechts: "hand", trage: "trage" };
/** ab wann ein Weg groß ist und Ausholen braucht, in Grad oder Zeichenmaßen */
const GROSS: Partial<Record<keyof HaltungPlan, number>> = { dreh: 30, beuge: 11, neige: 11, schub: 34, rund: 14, schulter: 14, becken: 34, kopf: 40, links: 130, rechts: 130 };
const haelt = (h: HaltungPlan, k: "links" | "rechts") => h[k]?.an !== undefined && h[k]?.griff !== "zeig";
const weite = (a: unknown, b: unknown, k: keyof HaltungPlan): number => { const x = a as { zu?: P2; dreh?: number }, y = b as { zu?: P2; dreh?: number }; return k === "kopf" ? Math.abs(y.dreh! - x.dreh!) : typeof a === "number" ? Math.abs((b as number) - a) : Array.isArray(a) ? Math.hypot(...a.map((v, i) => v - (b as number[])[i])) : x?.zu && y?.zu ? Math.hypot(x.zu[0] - y.zu[0], x.zu[1] - y.zu[1]) : 0; };
const eng = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), sanft = (x: number) => { const u = eng(x, 0, 1); return u * u * (3 - 2 * u); };
/** Gesicht: Brauen zuerst, Lider und Pupillen mit ihnen, Mund zuletzt. Die Seiten sind ein Bild versetzt. Nie ein harter Tausch */
const mieneMischen = (x: Miene, y: Miene, t: number, D: number): Miene => {
  const F = eng(D, 4, 9), br = (d: number) => feder(t - d, F * 0.7, 0.62, 0.7), li = sanft(t / (F * 0.7)), mu = sanft((t - F * 0.18) / F), r = D < REFLEX ? 0 : 1;
  return { lid: zwischen(x.lid, y.lid, li), unterlid: zwischen(x.unterlid, y.unterlid, li), pupille: zwischen(x.pupille, y.pupille, li), mund: zwischen(x.mund, y.mund, mu), braue: [zwischen(x.braue[0], y.braue[0], br(0)), zwischen(x.braue[1], y.braue[1], br(r))], brauenwinkel: [zwischen(x.brauenwinkel[0], y.brauenwinkel[0], br(0)), zwischen(x.brauenwinkel[1], y.brauenwinkel[1], br(r))] };
};
/** Füße versetzen sich mit echten Schritten, einer nach dem anderen, statt über den Boden zu gleiten */
const fuesseMischen = (x: Haltung["fuesse"], y: Haltung["fuesse"], n: Natur, u: number): Haltung["fuesse"] => {
  const geht = [0, 1].filter((i) => Math.abs(x[i].x - y[i].x) > 5 || x[i].zeh * y[i].zeh < 0 || Math.abs((x[i].schritt ?? 0) - (y[i].schritt ?? 0)) > 8); if (!geht.length || y.some((q) => q.hoch) || x.some((q) => q.hoch && n.seit <= 0)) return zwischen(x, y, u);
  if (y[geht[0]].x > x[geht[0]].x) geht.reverse(); const D = Math.max(n.dauer, 7 * geht.length) / geht.length;
  return x.map((a, i) => { const j = geht.indexOf(i); if (j < 0) return zwischen(a, y[i], u); const q = eng((n.seit - j * D) / D, 0, 1), s = sanft(q), auf = Math.sin(Math.PI * q) ** 2; return { x: zwischen(a.x, y[i].x, s), zeh: q < 0.5 ? a.zeh : y[i].zeh, hoch: zwischen(a.hoch ?? 0, 0, s) + auf * eng(Math.abs(a.x - y[i].x) * 0.45, 12, 26), ...((a.schritt || y[i].schritt) && { schritt: zwischen(a.schritt ?? 0, y[i].schritt ?? 0, s) }), ferse: zwischen(a.ferse ?? 0, y[i].ferse ?? 0, s) + 16 * auf * (1 - q) }; }) as Haltung["fuesse"];
};
/** eine Stufe der natürlichen Bewegung für ein Feld */
const naturMischen = (k: keyof HaltungPlan, x: unknown, y: unknown, s: Stufe, stufen: Stufe[], i: number): unknown => {
  const n = s.natur!, D = n.dauer, teil = TEIL[k];
  if (k === "miene") return mieneMischen(x as Miene, y as Miene, n.seit, D);
  if (k === "fuesse") return fuesseMischen(x as Haltung["fuesse"], y as Haltung["fuesse"], n, s.u);
  if (!teil) return zwischen(x, y, s.u);
  const arm = k === "links" || k === "rechts", vorher = arm ? stufen.slice(0, i).filter((q) => q.neu[k] !== undefined).pop() : undefined, los = arm && !!vorher && haelt(vorher.neu, k);
  if (arm && haelt(s.neu, k)) return zwischen(x, y, s.u); // greift pünktlich und ohne Federn
  const g = GROSS[k], hol = !g || los ? 0 : (n.hol ?? (n.fuehrt === "kraft" ? 1 : 0)) * holMass(weite(x, y, k), g), u = antwort(teil, n.seit, D, { fuehrt: n.fuehrt, hol, spannung: n.spannung });
  if (typeof x === "number" && arm) return zwischen(x, y as number, eng(u, 0, 1));
  const z = zwischen(x, y, u);
  if (k === "kopf") { const a = x as Haltung["kopf"], b = y as Haltung["kopf"], c = z as Haltung["kopf"]; return { ...c, nick: c.nick + 5 * Math.min(1, Math.abs(a.dreh - b.dreh) / 60) * Math.sin(Math.PI * eng(u, 0, 1)) ** 2 }; } // Kopf dreht über einen kleinen Bogen
  if (arm && (x as Hand).zu) { // Hände fliegen Bögen, auch wenn der Plan keinen nennt
    const a = x as Hand, b = y as Hand, c = z as Hand, dx = b.zu[0] - a.zu[0], dy = b.zu[1] - a.zu[1], l = Math.hypot(dx, dy), w = Math.sin(Math.PI * eng(u, 0, 1)) ** 2, aussen = k === "links" ? -1 : 1, seite = Math.sign(-dy * aussen) || 1, m = sanft((l - 60) / 90) * l * 0.1, q = s.neu[k]!.bogen ?? (l > 1 ? [(-dy / l) * seite * m, (dx / l) * seite * m] : [0, 0]);
    return { ...c, vor: zwischen(a.vor ?? 0, b.vor ?? 0, eng(u, 0, 1)), zu: [c.zu[0] + q[0] * w, c.zu[1] + q[1] * w] };
  }
  return z;
};
/** Leben im Stand: Atem, Standbein, Gleichgewicht, Blinzeln. Im bewussten Stillstand ruht alles */
const lebe = (H: Haltung, stufen: Stufe[]) => {
  const { f, seed, spannung = 1 } = stufen[0].natur!, locker = Math.min(1.5, 1 / spannung), ruhe = stufen.slice(1).reduce((x, s) => { const n = s.natur!; return n.still ? x * (1 - sanft(n.seit / 6)) : x + (1 - x) * sanft(n.seit / 20); }, stufen[0].natur!.still ? 0 : 1), a = atem(f, seed) * ruhe, b = standbein(f, seed) * ruhe * locker * (1 - 0.8 * H.sitz);
  H.schulter += 1.7 * a; H.rund -= 0.7 * a; H.beuge -= 0.9 * b; H.becken = [H.becken[0] + 8 * b, H.becken[1]]; H.kopf = { ...H.kopf, neig: H.kopf.neig + 0.9 * b, hoch: H.kopf.hoch + 0.8 * a };
  // Schwerpunkt aus Becken, Rumpf und Kopf bleibt über den Füßen; beim Schritt trägt der stehende Fuß
  const j = gelenke(H), xs = H.fuesse.map((q) => q.x), hoch = H.fuesse.map((q) => eng((q.hoch ?? 0) / 20, 0, 1)), sp = 0.4 * j.becken[0] + 0.38 * j.ruecken(0.6)[0] + 0.22 * j.kopf[0], l = Math.min(...xs) - 8, r = Math.max(...xs) + 8, raus = (Math.max(0, sp - r) - Math.max(0, l - sp)) * (1 - H.sitz);
  H.becken = [H.becken[0] - raus + 0.3 * (1 - H.sitz) * (hoch[0] * (xs[1] - sp) + hoch[1] * (xs[0] - sp)), H.becken[1]];
  let zu = ruhe > 0.6 && stufen.slice(1).every((s) => s.natur!.seit > 12 || s.natur!.seit < 0) ? blinzeln(f, seed) : 0, dreh = stufen[0].neu.kopf?.dreh ?? 0;
  // beim großen Umwenden schließen sich die Lider kurz, bei Schreck nicht
  for (const s of stufen.slice(1)) { const neu = s.neu.kopf?.dreh; if (neu !== undefined) { if (Math.abs(neu - dreh) > 24 && s.natur!.dauer >= REFLEX) zu = Math.max(zu, lidschlag(Math.floor(s.natur!.seit) - 2)); dreh = neu; } }
  H.zu = Math.max(H.zu, zu); H.weich = true;
};
const haeltHand = (h: HaltungPlan, k: keyof HaltungPlan) => (k === "links" || k === "rechts") && haelt(h, k);
/** Jedes Feld läuft für sich: Augen dürfen fertig sein, während der Rumpf noch unterwegs ist. Nur so entsteht Überlappung statt Pose auf Pose */
export const feldMischen = <T,>(stufen: Stufe[], k: keyof HaltungPlan, wert: (h: HaltungPlan) => T, unterwegs?: (x: T, s: Stufe) => T): T =>
  stufen.slice(1).reduce((x, s, i) => { if (s.neu[k] === undefined) return x; if (s.natur && !s.natur.fest) { const y = naturMischen(k, x, wert(s.neu), s, stufen, i + 1) as T; return unterwegs && haeltHand(s.neu, k) ? unterwegs(y, s) : y; } const y = zwischen(x, wert(s.neu), s.u); return unterwegs ? unterwegs(y, s) : y; }, wert(stufen[0].neu));
/** Hand, die auf etwas zeigt: Arm geht zum Ziel, soweit er reicht, der Finger zeigt weiter */
const zeigeHand = (h: Hand, s: P2, ziel: readonly number[]): Hand => { const d: P2 = [ziel[0] - s[0], ziel[1] - s[1]], l = Math.hypot(...d) || 1, r = Math.min(Math.max(l * 0.6, l - 30), ARMLAENGE * 0.94), w = (Math.atan2(d[1], d[0]) * 180) / Math.PI; return { ...h, zu: [s[0] + (d[0] / l) * r, s[1] + (d[1] / l) * r], finger: h.finger ?? (w < -90 ? w + 360 : w), vor: 0 }; };
/** Eingriffe von außen, in fester Reihenfolge: erst der Körper (Gehen, Last), dann freie Hände (`frei` = 1: ohne Ziel im Raum), zuletzt der Blick */
export type Zusatz = { koerper?: (h: Haltung) => void; /** freie Hand aus der Ansicht von vorn in diese Ansicht (`richtung`) */ frei?: (h: Hand, q: "links" | "rechts") => Hand; hand?: (h: Hand, q: "links" | "rechts", frei: number) => Hand };
export const spielHaltung = (stufen: Stufe[], karte?: Karte, zusatz?: Zusatz): Haltung => {
  const H = { ...STAND } as Record<string, unknown>;
  const hand = (q: "links" | "rechts") => (x: unknown, s: Stufe) => { const b = s.neu[q]?.bogen, w = Math.sin(Math.PI * Math.min(1, s.t)), h = x as Hand; return b ? { ...h, zu: [h.zu[0] + b[0] * w, h.zu[1] + b[1] * w] as P2 } : h; };
  for (const k of Object.keys(STAND) as (keyof Haltung)[]) if (k !== "blick" && k !== "links" && k !== "rechts") H[k] = feldMischen<unknown>(stufen, k, (h) => haltungAus({ [k]: h[k] } as HaltungPlan, karte)[k]);
  const fertig = H as unknown as Haltung, natur = stufen[0].natur, s0 = natur && gelenke(fertig); if (natur) lebe(fertig, stufen); const s1 = natur && gelenke(fertig);
  zusatz?.koerper?.(fertig);
  const g0 = gelenke(fertig), kopf = g0.kopf;
  for (const q of ["links", "rechts"] as const) {
    const wert = (h: HaltungPlan) => { const p = h[q], z = haltungAus({ [q]: p } as HaltungPlan, karte)[q]; return p?.griff === "zeig" && p.an !== undefined && karte ? zeigeHand({ ...z, finger: p.finger }, g0[q].a, karte(p.an)) : zusatz?.frei && p?.an === undefined ? zusatz.frei(z, q) : z; };
    fertig[q] = feldMischen<Hand>(stufen, q, wert, hand(q) as (x: Hand, s: Stufe) => Hand);
    if (natur) { // freie Hand hängt an der Schulter: Sie geht mit Atem und Standbein mit und bleibt in Reichweite
      const frei = eng(feldMischen(stufen, q, (h) => (h[q]?.an === undefined ? 1 : 0)), 0, 1), d: P2 = [s1![q].a[0] - s0![q].a[0], s1![q].a[1] - s0![q].a[1]], a = g0[q].a, z = fertig[q].zu, zu: P2 = [z[0] + d[0] * frei * 0.9, z[1] + d[1] * frei * 0.9], l = Math.hypot(zu[0] - a[0], zu[1] - a[1]), k = 1 + frei * (Math.min(1, (ARMLAENGE * 0.985) / l) - 1);
      fertig[q] = { ...fertig[q], zu: [a[0] + (zu[0] - a[0]) * k, a[1] + (zu[1] - a[1]) * k] };
    }
    if (zusatz?.hand) fertig[q] = zusatz.hand(fertig[q], q, feldMischen(stufen, q, (h) => (h[q]?.an === undefined ? 1 : 0)));
  }
  fertig.blick = feldMischen(stufen, "blick", (h) => (Array.isArray(h.blick) ? (h.blick as P2) : h.blick && karte ? blickZu(karte(h.blick.an), kopf) : ([0, 0] as P2)));
  return fertig;
};
/** Tippfehler im Plan sollen auffallen, statt still die Grundhaltung zu zeigen */
export const haltungFehler = (h: HaltungPlan, da?: RequisitPlan[], figuren: string[] = [], orte: string[] = []): string[] => {
  const err: string[] = [], nur = (wo: string, o: object | undefined, k: string[]) => Object.keys(o ?? {}).filter((x) => !k.includes(x)).forEach((x) => err.push(`${wo}: „${x}“ gibt es nicht (${k.join(", ")})`));
  nur("haltung", h, Object.keys(STAND)); nur("kopf", h.kopf, Object.keys(STAND.kopf)); nur("trage", h.trage, Object.keys(STAND.trage));
  if (typeof h.miene === "string" && !Object.hasOwn(MIENEN, h.miene)) err.push(`miene „${h.miene}“ gibt es nicht (${Object.keys(MIENEN).join(", ")})`);
  const ziel = (z: Ziel | undefined) => { if (typeof z !== "string") { if (z !== undefined && !(Array.isArray(z) && z.length === 3 && z.every(Number.isFinite))) err.push(`Ziel ${JSON.stringify(z)} braucht drei Zahlen oder einen Namen`); return; } const [n, teil] = z.split("."); if (n === "ort") { if (!orte.includes(teil)) err.push(`„${z}“: diesen Punkt hat der Ort nicht (${orte.join(", ") || "keiner benannt"})`); return; } if (figuren.includes(n)) { if (!["kopf", "brust", "fuss"].includes(teil)) err.push(`„${z}“: ${teil} gibt es nicht (kopf, brust, fuss)`); return; } try { requisitPunkt(da, z); } catch (e) { err.push((e as Error).message); } };
  for (const s of ["links", "rechts"] as const) { nur(s, h[s], ["zu", "an", "griff", "finger", "knick", "hinten", "vor", "bogen", "weit", "mit", "gesicht", "nebenbei"]); const g = h[s]?.griff; if (g && !GRIFFE.includes(g)) err.push(`griff „${g}“ gibt es nicht (${GRIFFE.join(", ")})`); ziel(h[s]?.an); const m = h[s]?.mit; if (m !== undefined) { const [n, t = "mitte"] = m.split("."), r = da?.find((x) => (x.name ?? x.was) === n), P = r && REQUISITEN[r.was]?.punkte; if (!P || !Object.hasOwn(P, t)) err.push(`mit „${m}“: ${P ? `${t} gibt es nicht (${Object.keys(P).join(", ")})` : `${n} steht nicht in dieser Einstellung`}`); if (h[s]?.an === undefined) err.push(`mit „${m}“ braucht an: Was soll die Spitze treffen?`); } }
  if (h.blick && !Array.isArray(h.blick)) ziel(h.blick.an);
  return err;
};

export class Figurkarte extends Actor {
  private rs: Req | null = null; private zone = { uKopf: { value: new THREE.Vector4(0.5, 0.7, 0.12, 0.1) }, uRumpf: { value: new THREE.Vector4(0.5, 0.5, 0.1, 0.1) }, uFuell: { value: new THREE.Vector4() }, uSchleier: { value: new THREE.Vector4() }, uKante: { value: new THREE.Vector2() }, uKanteFarbe: { value: new THREE.Vector3() }, uKanteMass: { value: new THREE.Vector4() } };
  constructor(parent: THREE.Object3D) { super(parent, GEO); figurShade(this.mat, this.zone); }
  stelle(F: FigurPlatz, cam: THREE.Vector3, lage: Lage, anker: V3 | null, vor: number, req: (key: string, k: number, draw: (p: Pen) => void) => Req, mitSchatten: boolean) {
    const vorn = anker ?? F.vorn ?? null, { w, n, P } = lageVon(F.pos, cam), lagen = (["links", "rechts"] as const).filter((s) => F.anker[s]), key = `${F.name}|${JSON.stringify([F.haltung, F.licht, F.seed])}`;
    const d = cam.distanceTo(P.clone().setY(P.y + 1.1 * F.scale)) / F.scale, k = d < 2 ? 3 : d < 3.6 ? 2.2 : d < 6.5 ? 1.6 : 0.8;
    const mal = (l: Lage) => (p: Pen) => { p.g.translate(-KARTE.x, -KARTE.y); zeichneFigur(p, F.anzug, F.haltung, l, { licht: F.licht, seed: F.seed, lagen }); };
    this.r = req(`${lage}|${lagen}|${key}`, k, mal(lage)); this.rs = mitSchatten ? req(`alles|${key}`, Math.min(k, 0.8), mal("alles")) : null;
    // näher zur Kamera und im selben Maß kleiner: Alle Lagen decken sich im Bild
    const q = vorn ? (new THREE.Vector3(...vorn).sub(cam).dot(n) + vor) / P.clone().sub(cam).dot(n) : 1, m = this.mesh;
    const H = kartenHoehe(F); m.geometry = F.haltung.sitz ? GEO_SITZ : GEO; m.visible = true; m.position.copy(cam).addScaledVector(P.sub(cam), q); m.rotation.set(0, w, 0); m.scale.setScalar(F.scale * q); m.castShadow = false;
    const j = gelenke(F.haltung, F.seed), u = (p: P2): P2 => [(p[0] - KARTE.x) / KARTE.w, 1 - (p[1] - KARTE.y) / H], kk = u(j.kopf), rr = u(j.ruecken(0.5));
    this.zone.uKopf.value.set(...kk, 124 / KARTE.w, 118 / H); this.zone.uRumpf.value.set(...rr, 95 / KARTE.w, 125 / H);
    const Z = F.zusatzlicht, z = this.zone; if (!Z) { z.uFuell.value.set(0, 0, 0, 0); return; }
    // eigene Armkarten zeigen nur einen Hauch Kante, sonst zeichnete sie die Schulternaht nach
    z.uFuell.value.set(...Z.fuell, 1); z.uSchleier.value.set(...Z.schleier, Z.seite); z.uKante.value.set(Z.kante.x, Z.kante.y); z.uKanteFarbe.value.set(...Z.kante.farbe).multiplyScalar(lage === "koerper" ? 1 : 0.4); z.uKanteMass.value.set(1 / KARTE.w, 1 / H, KANTE[0], KANTE[1]);
  }
  bind() { super.bind(); const t = this.rs?.tex; if (t) this.wurfBild(t); }
}
/** alle Karten einer Figur: Körper, und je greifender Hand Handfläche und Finger */
export const lagenVon = (F: FigurPlatz): { lage: Lage; anker: V3 | null; vor: number }[] => [{ lage: "koerper", anker: null, vor: 0 },
  ...(["links", "rechts"] as const).flatMap((s) => { const a = F.anker[s]; if (!a) return []; const g = F.haltung[s].griff, um = g === "henkel" || g === "spitz"; return [{ lage: `arm_${s}` as Lage, anker: a, vor: um ? -HINTER : VOR }, ...(um ? [{ lage: `finger_${s}` as Lage, anker: a, vor: VOR }] : [])]; })];
