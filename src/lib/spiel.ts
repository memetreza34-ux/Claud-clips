// Stellt die spielende Figur (figur.ts) in den Raum. Die Figur ist eine Karte, die zur Kamera schaut. Ziele für Hand und Blick
// liegen im Raum und werden durch die Kamera auf diese Karte gerechnet. Ein greifender Arm bekommt eigene Karten in der Tiefe
// des Gegenstands: Handfläche dahinter, Finger davor. So umschließt die Hand das Ding wirklich, aus jeder Kamera.
import * as THREE from "three";
import { Actor, SU, type Req } from "../videos/pigeon/cast";
import { figurShade } from "../videos/pigeon/cardshade";
import type { Pen } from "../videos/pigeon/toon";
import { ARMLAENGE, GRIFFE, MIENEN, STAND, gelenke, zeichneFigur, zwischen, type Anzug, type Hand, type Haltung, type Lage, type Miene, type P2 } from "./figur";
import type { V3 } from "./room";
import { requisitPunkt, type RequisitPlan } from "../sets/requisiten";

/** Ziel im Raum: Koordinaten oder Name eines Punktes, z.B. "tasse.henkel" */
export type Ziel = V3 | string;
export type HandPlan = Partial<Hand> & { an?: Ziel };
export type HaltungPlan = Partial<Omit<Haltung, "miene" | "links" | "rechts" | "kopf" | "blick" | "trage">> & { trage?: Partial<Haltung["trage"]>; kopf?: Partial<Haltung["kopf"]>; miene?: keyof typeof MIENEN | Miene; blick?: P2 | { an: Ziel }; links?: HandPlan; rechts?: HandPlan };
export type FigurPlatz = { name: string; anzug: Anzug; pos: V3; scale: number; haltung: Haltung; seed: number; licht: number; /** Raumpunkte, an denen eine Hand liegt */ anker: { links?: V3; rechts?: V3 }; /** vorderster Fuß: So weit vorn steht die Körperkarte */ vorn?: V3 };

const KARTE = { x: -200, y: -100, w: 1000, h: 1100 };
const GEO = (() => { const g = new THREE.PlaneGeometry(KARTE.w * SU, KARTE.h * SU); g.translate((KARTE.x + KARTE.w / 2 - 300) * SU, (975 - KARTE.y - KARTE.h / 2) * SU, 0); return g; })();
/** Tiefenabstand der Handfläche hinter und der Finger vor dem Griffpunkt, in Metern */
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
export type Karte = (z: Ziel) => P2 | [number, number, number];
export const blickZu = (z: readonly number[], k: P2): P2 => { const d: P2 = [z[0] - k[0], z[1] - k[1]], l = Math.hypot(...d) || 1, st = Math.min(1, l / 170); return [(d[0] / l) * st, (d[1] / l) * st]; };
export const haltungAus = (h: HaltungPlan, karte?: Karte): Haltung => {
  const hand = (z: HandPlan | undefined, s: Hand): Hand => { const { an, ...rest } = z ?? {}; return { ...s, ...rest, ...(an !== undefined && karte ? ((k) => ({ zu: [k[0], k[1]] as P2, vor: k[2] ?? 0 }))(karte(an)) : {}) }; };
  const { miene, blick, kopf, links, rechts, trage: _t, ...alle } = h, rest = Object.fromEntries(Object.entries(alle).filter(([, x]) => x !== undefined)), H: Haltung = { ...STAND, ...rest, kopf: { ...STAND.kopf, ...kopf }, trage: { ...STAND.trage, ...h.trage }, miene: typeof miene === "string" ? MIENEN[miene] : miene ?? STAND.miene, links: hand(links, STAND.links), rechts: hand(rechts, STAND.rechts), blick: [0, 0] };
  if (Array.isArray(blick)) H.blick = blick as P2;
  else if (blick && karte) H.blick = blickZu(karte(blick.an), gelenke(H).kopf);
  return H;
};
export { zwischen };
/** Schritte einer Haltung in zeitlicher Folge: was sich ändert und wie weit (u). Der erste ist der Anfang. */
export type Stufe = { neu: HaltungPlan; u: number; t: number };
/** Jedes Feld läuft für sich: Augen dürfen fertig sein, während der Rumpf noch unterwegs ist. Nur so entsteht Überlappung statt Pose auf Pose */
export const feldMischen = <T,>(stufen: Stufe[], k: keyof HaltungPlan, wert: (h: HaltungPlan) => T, unterwegs?: (x: T, s: Stufe) => T): T =>
  stufen.slice(1).reduce((x, s) => { if (s.neu[k] === undefined) return x; const y = zwischen(x, wert(s.neu), s.u); return unterwegs ? unterwegs(y, s) : y; }, wert(stufen[0].neu));
/** Hand, die auf etwas zeigt: Arm geht zum Ziel, soweit er reicht, der Finger zeigt weiter */
const zeigeHand = (h: Hand, s: P2, ziel: readonly number[]): Hand => { const d: P2 = [ziel[0] - s[0], ziel[1] - s[1]], l = Math.hypot(...d) || 1, r = Math.min(Math.max(l * 0.6, l - 30), ARMLAENGE * 0.94), w = (Math.atan2(d[1], d[0]) * 180) / Math.PI; return { ...h, zu: [s[0] + (d[0] / l) * r, s[1] + (d[1] / l) * r], finger: h.finger ?? (w < -90 ? w + 360 : w), vor: 0 }; };
/** Eingriffe von außen, in fester Reihenfolge: erst der Körper (Gehen, Last), dann freie Hände (`frei` = 1: ohne Ziel im Raum), zuletzt der Blick */
export type Zusatz = { koerper?: (h: Haltung) => void; hand?: (h: Hand, q: "links" | "rechts", frei: number) => Hand };
export const spielHaltung = (stufen: Stufe[], karte?: Karte, zusatz?: Zusatz): Haltung => {
  const H = { ...STAND } as Record<string, unknown>;
  const hand = (q: "links" | "rechts") => (x: unknown, s: Stufe) => { const b = s.neu[q]?.bogen, w = Math.sin(Math.PI * Math.min(1, s.t)), h = x as Hand; return b ? { ...h, zu: [h.zu[0] + b[0] * w, h.zu[1] + b[1] * w] as P2 } : h; };
  for (const k of Object.keys(STAND) as (keyof Haltung)[]) if (k !== "blick" && k !== "links" && k !== "rechts") H[k] = feldMischen<unknown>(stufen, k, (h) => haltungAus({ [k]: h[k] } as HaltungPlan, karte)[k]);
  const fertig = H as unknown as Haltung; zusatz?.koerper?.(fertig);
  const g0 = gelenke(fertig), kopf = g0.kopf;
  for (const q of ["links", "rechts"] as const) {
    const wert = (h: HaltungPlan) => { const p = h[q], z = haltungAus({ [q]: p } as HaltungPlan, karte)[q]; return p?.griff === "zeig" && p.an !== undefined && karte ? zeigeHand({ ...z, finger: p.finger }, g0[q].a, karte(p.an)) : z; };
    fertig[q] = feldMischen<Hand>(stufen, q, wert, hand(q) as (x: Hand, s: Stufe) => Hand);
    if (zusatz?.hand) fertig[q] = zusatz.hand(fertig[q], q, feldMischen(stufen, q, (h) => (h[q]?.an === undefined ? 1 : 0)));
  }
  fertig.blick = feldMischen(stufen, "blick", (h) => (Array.isArray(h.blick) ? (h.blick as P2) : h.blick && karte ? blickZu(karte(h.blick.an), kopf) : ([0, 0] as P2)));
  return fertig;
};
/** Tippfehler im Plan sollen auffallen, statt still die Grundhaltung zu zeigen */
export const haltungFehler = (h: HaltungPlan, da?: RequisitPlan[], figuren: string[] = []): string[] => {
  const err: string[] = [], nur = (wo: string, o: object | undefined, k: string[]) => Object.keys(o ?? {}).filter((x) => !k.includes(x)).forEach((x) => err.push(`${wo}: „${x}“ gibt es nicht (${k.join(", ")})`));
  nur("haltung", h, Object.keys(STAND)); nur("kopf", h.kopf, Object.keys(STAND.kopf)); nur("trage", h.trage, Object.keys(STAND.trage));
  if (typeof h.miene === "string" && !Object.hasOwn(MIENEN, h.miene)) err.push(`miene „${h.miene}“ gibt es nicht (${Object.keys(MIENEN).join(", ")})`);
  const ziel = (z: Ziel | undefined) => { if (typeof z !== "string") { if (z !== undefined && !(Array.isArray(z) && z.length === 3 && z.every(Number.isFinite))) err.push(`Ziel ${JSON.stringify(z)} braucht drei Zahlen oder einen Namen`); return; } const [n, teil] = z.split("."); if (figuren.includes(n)) { if (!["kopf", "brust", "fuss"].includes(teil)) err.push(`„${z}“: ${teil} gibt es nicht (kopf, brust, fuss)`); return; } try { requisitPunkt(da, z); } catch (e) { err.push((e as Error).message); } };
  for (const s of ["links", "rechts"] as const) { nur(s, h[s], ["zu", "an", "griff", "finger", "knick", "hinten", "vor", "bogen"]); const g = h[s]?.griff; if (g && !GRIFFE.includes(g)) err.push(`griff „${g}“ gibt es nicht (${GRIFFE.join(", ")})`); ziel(h[s]?.an); }
  if (h.blick && !Array.isArray(h.blick)) ziel(h.blick.an);
  return err;
};

export class Figurkarte extends Actor {
  private rs: Req | null = null; private zone = { uKopf: { value: new THREE.Vector4(0.5, 0.7, 0.12, 0.1) }, uRumpf: { value: new THREE.Vector4(0.5, 0.5, 0.1, 0.1) } };
  constructor(parent: THREE.Object3D) { super(parent, GEO); figurShade(this.mat, this.zone); }
  stelle(F: FigurPlatz, cam: THREE.Vector3, lage: Lage, anker: V3 | null, vor: number, req: (key: string, k: number, draw: (p: Pen) => void) => Req, mitSchatten: boolean) {
    const vorn = anker ?? F.vorn ?? null, { w, n, P } = lageVon(F.pos, cam), lagen = (["links", "rechts"] as const).filter((s) => F.anker[s]), key = `${F.name}|${JSON.stringify([F.haltung, F.licht, F.seed])}`;
    const d = cam.distanceTo(P.clone().setY(P.y + 1.1 * F.scale)) / F.scale, k = d < 2 ? 3 : d < 3.6 ? 2.2 : d < 6.5 ? 1.6 : 0.8;
    const mal = (l: Lage) => (p: Pen) => { p.g.translate(-KARTE.x, -KARTE.y); zeichneFigur(p, F.anzug, F.haltung, l, { licht: F.licht, seed: F.seed, lagen }); };
    this.r = req(`${lage}|${lagen}|${key}`, k, mal(lage)); this.rs = mitSchatten ? req(`alles|${key}`, Math.min(k, 0.8), mal("alles")) : null;
    // näher zur Kamera und im selben Maß kleiner: Alle Lagen decken sich im Bild
    const q = vorn ? (new THREE.Vector3(...vorn).sub(cam).dot(n) + vor) / P.clone().sub(cam).dot(n) : 1, m = this.mesh;
    m.visible = true; m.position.copy(cam).addScaledVector(P.sub(cam), q); m.rotation.set(0, w, 0); m.scale.setScalar(F.scale * q); m.castShadow = false;
    const j = gelenke(F.haltung, F.seed), u = (p: P2): P2 => [(p[0] - KARTE.x) / KARTE.w, 1 - (p[1] - KARTE.y) / KARTE.h], kk = u(j.kopf), rr = u(j.ruecken(0.5));
    this.zone.uKopf.value.set(...kk, 124 / KARTE.w, 118 / KARTE.h); this.zone.uRumpf.value.set(...rr, 95 / KARTE.w, 125 / KARTE.h);
  }
  bind() { super.bind(); const t = this.rs?.tex; if (t) this.wurfBild(t); }
}
/** alle Karten einer Figur: Körper, und je greifender Hand Handfläche und Finger */
export const lagenVon = (F: FigurPlatz): { lage: Lage; anker: V3 | null; vor: number }[] => [{ lage: "koerper", anker: null, vor: 0 },
  ...(["links", "rechts"] as const).flatMap((s) => { const a = F.anker[s]; if (!a) return []; const g = F.haltung[s].griff, um = g === "henkel" || g === "spitz"; return [{ lage: `arm_${s}` as Lage, anker: a, vor: um ? -HINTER : VOR }, ...(um ? [{ lage: `finger_${s}` as Lage, anker: a, vor: VOR }] : [])]; })];
