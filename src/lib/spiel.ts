// Stellt die spielende Figur (figur.ts) in den Raum. Die Figur ist eine Karte, die zur Kamera schaut. Ziele für Hand und Blick
// liegen im Raum und werden durch die Kamera auf diese Karte gerechnet. Ein greifender Arm bekommt eigene Karten in der Tiefe
// des Gegenstands: Handfläche dahinter, Finger davor. So umschließt die Hand das Ding wirklich, aus jeder Kamera.
import * as THREE from "three";
import { Actor, SU, type Req } from "../videos/pigeon/cast";
import { figurShade } from "../videos/pigeon/cardshade";
import type { Pen } from "../videos/pigeon/toon";
import { GRIFFE, MIENEN, STAND, gelenke, zeichneFigur, zwischen, type Anzug, type Hand, type Haltung, type Lage, type Miene, type P2 } from "./figur";
import type { V3 } from "./room";
import { requisitPunkt, type RequisitPlan } from "../sets/requisiten";

/** Ziel im Raum: Koordinaten oder Name eines Punktes, z.B. "tasse.henkel" */
export type Ziel = V3 | string;
export type HandPlan = Partial<Hand> & { an?: Ziel };
export type HaltungPlan = Partial<Omit<Haltung, "miene" | "links" | "rechts" | "kopf" | "blick">> & { kopf?: Partial<Haltung["kopf"]>; miene?: keyof typeof MIENEN | Miene; blick?: P2 | { an: Ziel }; links?: HandPlan; rechts?: HandPlan };
export type FigurPlatz = { name: string; anzug: Anzug; pos: V3; scale: number; haltung: Haltung; seed: number; licht: number; /** Raumpunkte, an denen eine Hand liegt */ anker: { links?: V3; rechts?: V3 } };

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
/** Gegenrichtung: gezeichneter Punkt in den Raum, `vor` Meter näher an der Kamera, im Bild an derselben Stelle */
export const imRaum = (pos: V3, scale: number, cam: THREE.Vector3, [x, y]: P2, vor = 0): THREE.Vector3 => {
  const { r, P } = lageVon(pos, cam), Y = P.addScaledVector(r, (x - 300) * SU * scale); Y.y += (975 - y) * SU * scale; const d = cam.clone().sub(Y); return Y.addScaledVector(d, vor / d.length());
};
/** Plan zu vollständiger Haltung; `karte` rechnet Raumziele um (ohne Kamera, z.B. im Prüfer, bleiben sie weg) */
export const haltungAus = (h: HaltungPlan, karte?: (z: Ziel) => P2): Haltung => {
  const hand = (z: HandPlan | undefined, s: Hand): Hand => { const { an, ...rest } = z ?? {}; return { ...s, ...rest, ...(an !== undefined && karte ? { zu: karte(an) } : {}) }; };
  const { miene, blick, kopf, links, rechts, ...rest } = h, H: Haltung = { ...STAND, ...rest, kopf: { ...STAND.kopf, ...kopf }, miene: typeof miene === "string" ? MIENEN[miene] : miene ?? STAND.miene, links: hand(links, STAND.links), rechts: hand(rechts, STAND.rechts), blick: [0, 0] };
  if (Array.isArray(blick)) H.blick = blick as P2;
  else if (blick && karte) { const z = karte(blick.an), k = gelenke(H).kopf, d: P2 = [z[0] - k[0], z[1] - k[1]], l = Math.hypot(...d) || 1, st = Math.min(1, l / 170); H.blick = [(d[0] / l) * st, (d[1] / l) * st]; }
  return H;
};
export { zwischen };
/** Tippfehler im Plan sollen auffallen, statt still die Grundhaltung zu zeigen */
export const haltungFehler = (h: HaltungPlan, da?: RequisitPlan[]): string[] => {
  const err: string[] = [], nur = (wo: string, o: object | undefined, k: string[]) => Object.keys(o ?? {}).filter((x) => !k.includes(x)).forEach((x) => err.push(`${wo}: „${x}“ gibt es nicht (${k.join(", ")})`));
  nur("haltung", h, [...Object.keys(STAND), "fleck"]); nur("kopf", h.kopf, Object.keys(STAND.kopf));
  if (typeof h.miene === "string" && !Object.hasOwn(MIENEN, h.miene)) err.push(`miene „${h.miene}“ gibt es nicht (${Object.keys(MIENEN).join(", ")})`);
  const ziel = (z: Ziel | undefined) => { if (typeof z === "string") try { requisitPunkt(da, z); } catch (e) { err.push((e as Error).message); } };
  for (const s of ["links", "rechts"] as const) { nur(s, h[s], ["zu", "an", "griff", "finger", "knick", "hinten"]); const g = h[s]?.griff; if (g && !GRIFFE.includes(g)) err.push(`griff „${g}“ gibt es nicht (${GRIFFE.join(", ")})`); ziel(h[s]?.an); }
  if (h.blick && !Array.isArray(h.blick)) ziel(h.blick.an);
  return err;
};

export class Figurkarte extends Actor {
  private rs: Req | null = null; private zone = { uKopf: { value: new THREE.Vector4(0.5, 0.7, 0.12, 0.1) }, uRumpf: { value: new THREE.Vector4(0.5, 0.5, 0.1, 0.1) } };
  constructor(parent: THREE.Object3D) { super(parent, GEO); figurShade(this.mat, this.zone); }
  stelle(F: FigurPlatz, cam: THREE.Vector3, lage: Lage, vorn: V3 | null, vor: number, req: (key: string, k: number, draw: (p: Pen) => void) => Req, mitSchatten: boolean) {
    const { w, n, P } = lageVon(F.pos, cam), lagen = (["links", "rechts"] as const).filter((s) => F.anker[s]), key = `${F.name}|${JSON.stringify([F.haltung, F.licht, F.seed])}`;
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
