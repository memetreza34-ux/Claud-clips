// Set library: places built once and reused by every clip. A place (PlaceDef) holds its geometry, tested camera angles
// and marks where people stand. A clip only writes data in projects/<name>/shots.json (which place, which angles on
// which words, who stands where and changes face/arms/position on which word); src/sets/clip.ts turns that into sets.
// Catalogue for writing shots.json: src/sets/LIBRARY.md. A clip that needs a special gag extends a place (extend()).
import * as THREE from "three";
import { Outfit, Expr, ArmPose, Hold, FrontOpts, Pen, bodyFront, lastHands } from "../videos/pigeon/toon";
import { SU } from "../videos/pigeon/cast";
import type { Fuehrung } from "../lib/schauspiel";
import { type HaltungPlan, type Stufe, feldMischen, haltungAus, imRaum, spielHaltung } from "../lib/spiel";
import { KURVEN, type Kurve } from "../lib/kamera";
import { gelenke, type Anzug } from "../lib/figur";
import { ROLLEN, figurlicht, type Figurlicht, type Rolle } from "../lib/figurlicht";
import { alsLeseflaeche } from "../lib/leseflaeche";
import type { Anker } from "../lib/regie";
import { wesenVon, type ReaktionPlan } from "../lib/reaktion";
import { RequisitPlan, baueRequisit, besitzer, bewege, standAuf, standflaeche } from "./requisiten";
import { type Buehne as Spielort, auftritt, fertig, haltQ, koerperVon, nachhaengen, standort } from "./auftritt";
import type { Schritt } from "../lib/kamera";
import { dingSchatten, figurSchatten } from "../lib/kontakt";
import type { SzenenLicht } from "../lib/look";
import {
  RoomWorld, ShotCam, ShotRow, Stage, V3, LEAD, LiveCanvas, blinkAt, contact, personAt, q, clamp01,
} from "../lib/room";

/** a tested camera position; blur = lens blur (0 on wides, 8-14 on close-ups), drift = slow move in camera space */
export type Angle = { pos: V3; look: V3; fov: number; focus?: V3; blur?: number; drift?: V3; note: string; /** nur für Clips mit Look: alte Pläne ohne cam wählen ihn nie von selbst */ neu?: true };
/** a spot where a person can stand; y = floor height there, scale < 1 for people further back */
export type Mark = { x: number; z: number; y?: number; /** Sitzfläche in Metern über y: Wer hier `haltung.sitz` hat, sitzt darauf. x, z = Mitte der Hüfte */ sitz?: number; scale?: number; facing?: -1 | 0 | 1; note: string };
/** a surface that shows text from the shot plan ("text": {"<board>": "..."}); draw paints it (t = frames into shot) */
export type Board = { canvas: LiveCanvas; draw: (g: CanvasRenderingContext2D, text: string, t: number) => void; animated?: boolean; fallback: string };

export type PlaceDef = {
  key: string;
  /** one line for LIBRARY.md: what the place is and what it fits */
  about: string;
  build: (w: PlaceWorld) => void;
  angles: Record<string, Angle>;
  marks: Record<string, Mark>;
  /** key light per shot (az, el; see RoomWorld.seedSun); omitted = the engine's default per light */
  sun?: [number, number];
  /** nur mit Look: Richtung zur Sonne fest im Raum. Nötig, wenn das Licht durch gebaute Öffnungen fällt; `sun` drehte sie mit der ersten Kamera */
  sonne?: V3;
  /** camera feel: creep = slow zoom per frame, arrive = small push when a shot starts */
  /** box: where lens() may move the camera back to [x0, x1, zFront, yTop]; false = outdoors, no limit */
  cam?: { creep?: number; arrive?: boolean; box?: [number, number, number, number] | false; beats?: boolean };
  /** area where "crowd" walkers stroll toward the camera (+z): x range, z range, floor y */
  crowd?: { x: [number, number]; z: [number, number]; y: number };
  /** named effects a shot can start on a word ("fx": {"welle": "Wort"}); name -> note for LIBRARY.md */
  effects?: Record<string, string>;
  /** benannte Punkte für Hände, Werkzeuge und Blicke: "ort.schloss" */ punkte?: Record<string, V3>;
  /** height offset of the floor under (x, z) right now (moving decks); people follow it */
  floor?: (w: PlaceWorld, x: number, z: number) => number;
  /** per-frame animation of the place itself (water, clocks, screens) */
  tick?: (w: PlaceWorld, id: number, f: number) => void;
};

// ---------- shot plan (projects/<name>/shots.json) ----------
export const BEWEGUNGEN = ["einfach", "natuerlich"] as const;
export type Bewegung = (typeof BEWEGUNGEN)[number];
export type Richtung = number | V3 | string;
export type CastChange = {
  word: string; nth?: number; /** Bilder nach dem Wort oder Ereignis */ plus?: number; /** aus diesem Baustein entstanden (`reaktionen`), nicht von Hand setzen */ aus?: string;
  expr?: Expr; arms?: [ArmPose, ArmPose]; look?: number; facing?: -1 | 0 | 1;
  /** nur mit `richtung`: dreht sich auf der Stelle dorthin, mit echten Schritten */ richtung?: Richtung;
  /** walk to another mark, taking `dur` frames (default from the distance). Mit haltung: echte Schritte auf festen Tritten (src/lib/gang.ts) */
  walk?: string; dur?: number;
  mode?: "stand" | "sit" | "fall"; hide?: boolean; show?: boolean;
  /** take something in the right hand ("" = put it away) */
  hold?: Hold | "";
  /** spielende Figur: neue Haltung, `dauer` Bilder Übergang (Standard 7). Nur was sich ändert */ haltung?: HaltungPlan; dauer?: number; /** Verlauf wie bei der Kamera, sonst weich */ kurve?: Kurve;
  /** nur bei "bewegung": "natuerlich". Wer beginnt (sonst: Blick, wenn sich am selben Ereignis der Blick ändert), Ausholen 0 bis 1, danach bewusst stillstehen */ fuehrt?: Fuehrung; hol?: number; still?: boolean;
};
export type CastPlan = {
  who: string; at: string;
  expr?: Expr; arms?: [ArmPose, ArmPose]; look?: number; facing?: -1 | 0 | 1; mode?: "stand" | "sit" | "fall";
  hidden?: boolean; scale?: number; /** wie wichtig die Figur im Bild ist, bestimmt ihr Mindestlicht (docs/LICHT.md 10). Fehlt es: wer unter `motive` steht, ist haupt, sonst neben */ gewicht?: Rolle;
  /** something in the right hand: clipboard, mug, paper, phone, book, wrench */
  hold?: Hold;
  /** spielende Figur mit Gelenken statt fertiger Posen (docs/FIGUREN.md). expr, arms, look, facing, mode und hold gelten dann nicht */ haltung?: HaltungPlan;
  /** versetzte Teile, Ausholen, Nachschwingen, Atem, Standbein (docs/FIGUREN.md 6). Fehlt es, gilt der Plan */ bewegung?: Bewegung; still?: boolean; /** Körper und Kopf bleiben im Raum gedreht: Fährt die Kamera herum, sieht man die Figur von einer anderen Seite, statt dass sie sich mitdreht */ raumfest?: boolean;
  /** wohin der Körper im Raum zeigt: Grad (0 = nach +z, 90 = nach +x), Punkt, Marke, Ding oder Figur. Dann stimmt die Figur aus jeder Kamera, auch von hinten. Alle Haltungen so angeben, wie man sie von vorn sähe (docs/FIGUREN.md 8) */ richtung?: Richtung;
  on?: CastChange[];
};
/** Ding, das man lesen soll. wichtig: false = nur ruhig halten, niemand muss es lesen */
export type LesePlan = { was: string; ab?: Anker; /** Bilder, sonst bis zum Ende */ dauer?: number; /** Anzahl Wörter */ woerter?: number; /** Höhe eines Großbuchstabens in Metern, wenn das Ding sie nicht kennt */ hoehe?: number; wichtig?: boolean };
export type ShotPlan = {
  /** lines, cam, beats, punch, kick: plans without "fassung". Fassung 2 (docs/REGIE.md) uses kamera, weiter, motive. */
  lines?: number[]; kamera?: Schritt[]; weiter?: boolean; motive?: string[]; bewusst?: string[]; look?: string; licht?: SzenenLicht; blick?: Record<string, string>; place: string; light?: ShotRow["light"]; mood?: string; ambience?: string;
  /** camera: angle names; "angle@Wort" moves there on that word, "|cut" or "|whip" instead of a glide */
  cam?: string[];
  /** false: no automatic beat moves (a shot whose framing must stay, e.g. following a fall) */
  beats?: boolean;
  /** words with a reaction zoom (punch) or an impact shake (kick) */
  punch?: string[]; kick?: string[];
  cast?: CastPlan[];
  /** Dinge, die gegriffen werden, fallen oder zerbrechen (src/sets/requisiten.ts) */ requisiten?: RequisitPlan[];
  /** was hier gelesen werden soll (docs/LICHT.md, Lesefläche) */ lesen?: LesePlan[];
  /** Reaktionen als Absicht statt Einzelwerte (src/lib/reaktion.ts) */ reaktionen?: ReaktionPlan[];
  /** walkers in the background (places with a crowd area) */
  crowd?: number;
  /** place effects started on a word ("" = from the shot start), e.g. {"welle": "Teppich"} */
  fx?: Record<string, string>;
  /** text on the place's boards, e.g. {"tafel": "WARUM?"} */
  text?: Record<string, string>;
};
export type Plan = { fassung?: number; /** Zeichnung und Licht der Figuren: "E" Standard in neuen Clips, "C" Alternative, "D" abgelehnt. Fehlt das Feld, bleibt ein alter Clip, wie er ist (docs/FIGUREN.md 12 bis 14) */ figuren?: "C" | "D" | "E"; /** Look-Profil, docs/LICHT.md */ look?: string; /** für alle spielenden Figuren */ bewegung?: Bewegung; raumfest?: boolean; people?: Record<string, Outfit>; shots: ShotPlan[] };
export type Timing = {
  beat: (id: number, w: string, nth?: number) => number; A: (id: number) => number; B: (id: number) => number;
  /** phrase / word start frames in a shot (camera beat moves land on them) */
  phrases?: (id: number) => number[]; wordStarts?: (id: number) => number[];
  /** Regieplan (src/lib/regie.ts): shot whose stage shot id shows (`weiter`) */ fassung?: number; QUELLE?: number[];
};

// ---------- people ----------
const base = { skin: "#fbf8f2", boots: "#2b2a3c", buttons: "#ffd987" };
/** stock cast; a clip adds or overrides people in shots.json "people" */
export const CAST: Record<string, Anzug> = {
  /** spielende Figur (haltung): morgens zu Hause im Mantel */
  hausherr: { skin: "#fbe6d2", jacket: "#efe4cd", pants: "#e3d6bb", buttons: "#b06a5c", boots: "#7c2f3e", hair: "#6b4230", mantel: "#a63f4c", aufschlag: "#e8c9a0" },
  /** spielende Figuren (haltung) im Anzug, z. B. Bühne, Büro, Amt */
  moderator: { skin: "#fbdcc2", jacket: "#3f5f9e", pants: "#34466f", buttons: "#8fa3cf", boots: "#3a2c3e", tuch: "#e8c25a", hair: "#d9d4d2", hemd: "#f6f1e6", tie: "#d8a02c", moustache: "#d9d4d2", frisur: "glatze" },
  gewinner: { skin: "#fbe6d2", jacket: "#4f9a80", pants: "#5d5168", boots: "#74432f", tuch: "#fff6df", hair: "#8c4a26", hemd: "#fff6df", tie: "#c8483c", frisur: "glatt" },
  forscher: { ...base, jacket: "#5d86b0", pants: "#3a3f55", hat: "bald", hair: "#9a8f90", coat: "#f1efe8", glasses: "#2a2a34", tie: "#c0503a", build: "thin" },
  assistent: { ...base, jacket: "#cd763f", pants: "#484965", hat: "beanie", cap: "#3a6a9a", glasses: "#2a2a34", build: "thin" },
  passant: { ...base, jacket: "#a83b45", pants: "#5e4d76", hat: "fedora", cap: "#5a4636", coat: "#9a7a52", tie: "#2f3f6e" },
  chef: { ...base, jacket: "#2f3f6e", pants: "#26283a", hat: "bald", hair: "#3a2e36", moustache: "#3a2e36", tie: "#c0503a", build: "round" },
  reporter: { ...base, jacket: "#6d578f", pants: "#3a3550", hat: "hair", hair: "#8c5a36", glasses: "#7a2a2a", tie: "#e0b060", hold: "phone" },
  arbeiter: { ...base, jacket: "#e3af54", pants: "#3d4b6a", hat: "hardhat", cap: "#f0b030", beard: "#6a4a3a", belt: "#5a3a2a", build: "stout" },
  dame: { ...base, jacket: "#965e84", pants: "#4b3b62", dress: "#965e84", hat: "hair", hair: "#4b3b62", belt: null, glasses: "#2a2a34" },
  kind: { ...base, jacket: "#2b9c9b", pants: "#31374f", hat: "cap", cap: "#e3a34c", build: "kid" },
};
const CROWD: Outfit[] = [CAST.passant, CAST.assistent, CAST.dame, CAST.reporter, CAST.arbeiter, CAST.kind, CAST.forscher];

// ---------- the world ----------
export class PlaceWorld extends RoomWorld {
  boards: Record<string, Board> = {};
  /** anything a place or an extension wants to keep (groups it animates in tick) */
  parts: Record<string, THREE.Object3D> = {};

  constructor(
    readonly def: PlaceDef,
    camAt: (id: number, f: number) => import("../lib/room").Cam,
    PSHOTS: ShotRow[],
    readonly plans: ShotPlan[],
    readonly T: Timing,
    readonly people: Record<string, Outfit>,
    extra?: (w: PlaceWorld) => void,
    /** Clip mit Look: Orte dürfen hier mehr bauen. Alte Clips behalten ihr Bild. */ readonly neu = false,
  ) {
    super(camAt, PSHOTS);
    def.build(this);
    extra?.(this);
    if (def.sun) for (const s of PSHOTS) if (plans[s.id - 1]?.place === def.key) this.seedSun(s.id, def.sun[0], def.sun[1]);
    if (neu && def.sonne) this.fixSun(PSHOTS.filter((s) => plans[s.id - 1]?.place === def.key).map((s) => s.id), def.sonne);
    // Regieplan: several shots of one place under one light keep the first one's sun, or the shadows would jump at every cut
    if (T.fassung === 2) for (const s of PSHOTS) if (plans[s.id - 1]?.place === def.key) {
      const erste = PSHOTS.find((x) => plans[x.id - 1]?.place === def.key && x.light === s.light)!;
      this.sunCache.set(s.id, this.shotSun(erste.id));
    }
  }

  /** for place builders: sky dome with fog (exteriors) and no floating dust */
  sky(opts: { fogNear?: number; fogFar?: number; showSun?: (id: number) => boolean } = {}) {
    this.dust = false;
    this.addSkyDome({ fogNear: opts.fogNear, fogFar: opts.fogFar, showSun: opts.showSun });
  }
  /** for place builders: a text surface the shot plan can fill */
  board(name: string, canvas: LiveCanvas, fallback: string, draw: Board["draw"], animated = false) {
    this.boards[name] = { canvas, draw, fallback, animated };
  }
  /** start frame of effect `name` in shot id, or null when the shot does not use it */
  effectAt(id: number, name: string): number | null {
    const w = this.plan(id)?.fx?.[name];
    if (w === undefined) return null;
    return w ? this.at(id, w) : this.beginn(id);
  }
  floorAt(x: number, z: number) { return this.def.floor ? this.def.floor(this, x, z) : 0; }
  lightOf(id: number) { return this.PSHOTS[id - 1].light; }
  /** the shot whose stage is on screen in shot id: the shot itself, or an earlier one with `weiter` */
  quelle(id: number) { return this.T.QUELLE?.[id - 1] ?? id; }
  plan(id: number) { return this.plans[this.quelle(id) - 1]; }
  /** first frame of the stage of shot id */
  beginn(id: number) { return this.PSHOTS[this.quelle(id) - 1].a; }
  /** frame where `word` is spoken in shot id, minus the anticipation lead; "@ereignis" is that event's exact frame */
  at(id: number, word: string, nth?: number) { return einsatz(this.T, this.quelle(id), word, nth); }
  /** where cast member `ci` of shot id stands at frame f and what it does */
  castAt(id: number, f: number, ci: number) { return castState(this, this.quelle(id), f, this.plan(id).cast![ci]); }

  private dinge = new Map<RequisitPlan, THREE.Group>();
  private ding(id: number, r: RequisitPlan) { let g = this.dinge.get(r); if (!g) { g = baueRequisit(r); if (this.plans?.some((s, i) => (i + 1 === id || s.weiter) && s.lesen?.some((l) => l.was === (r.name ?? r.was)) && this.quelle(i + 1) === this.quelle(id))) alsLeseflaeche(g); this.root.add(g); this.dinge.set(r, g); } return g; }

  protected tick(id: number, f: number) {
    const t = f - this.beginn(id), texts = this.plan(id)?.text ?? {};
    for (const [name, b] of Object.entries(this.boards)) {
      const text = texts[name] ?? b.fallback;
      b.canvas.redraw(b.animated ? `${text}|${t}` : text, (g) => b.draw(g, text, t));
    }
    this.def.tick?.(this, id, f);
  }

  /** Zusatzlicht einer Figur mit Kopf bei `kopf`; die Skizze fragt dasselbe (scripts/skizze.mjs) */
  figurLicht(id: number, c: CastPlan, o: Anzug, kopf: THREE.Vector3): Figurlicht | undefined {
    const Z = this.zustand, m = this.plan(id)?.motive; if (!Z || !o.stil) return undefined;
    const e = this.zurKamera, k = kopf.clone().applyMatrix4(e), h = this.hemi;
    return figurlicht({ quellen: this.quellen().map((q) => ({ ...q, v: new THREE.Vector3(...q.bei).applyMatrix4(e).sub(k).toArray() })), raum: h.color.toArray().map((x) => x * h.intensity) as V3, ton: Z.licht.charTint, hell: Z.figurHell, lampen: Z.figurLampen, nacht: Z.fenster.nacht > 0.5,
      rolle: c.gewicht ?? (!m?.length || m.some((x) => x.split(".")[0] === c.who) ? "haupt" : "neben"), haut: o.skin ?? "#f5cda5", fuell: Z.figurFuell, kante: o.stil === "E" ? 0 : Z.figurKante });
  }
  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, plan = this.plan(id), L = q(light);
    if (!plan) return out;
    const marks = this.def.marks, gehalten = new Set<RequisitPlan>(), weg = new Set<string>(), zeit = (wort: string) => einsatz(this.T, this.quelle(id), wort);
    const S = plan.cast?.some((c) => c.haltung) || plan.requisiten?.some((r) => r.weg) ? auftritt(this, this.quelle(id), f, (x, z) => this.floorAt(x, z)) : null;
    (plan.cast ?? []).forEach((c, ci) => {
      const s = castState(this, this.quelle(id), f, c);
      if (s.hidden) { weg.add(c.who); return; }
      const m0 = marks[c.at], y = m0.y ?? 0, scale = (c.scale ?? 1) * (m0.scale ?? 1);
      const outfit = this.people[c.who] ?? CAST[c.who];
      if (c.haltung) {
        const K = S!.koerper.find((x) => x.c === c)!, h = fertig(this, this.quelle(id), f, S!, K, this.kamera), { pos } = K, griff: { links?: V3; rechts?: V3 } = {};
        // Saum hängt der Hüfte ein paar Bilder nach
        if ((c.on ?? []).some((x) => x.haltung || x.walk) || plan.requisiten?.some((r) => r.schwer)) { const v = koerperVon(this, this.quelle(id), f - 4, c).roh, hub = (x: typeof h) => x.becken[0] - x.beuge * 0.5; h.schwung = Math.max(-26, Math.min(26, (hub(v) - hub(K.roh)) * 1.1)); }
        nachhaengen(this, this.quelle(id), f, K, this.kamera, h, (x, z) => this.floorAt(x, z));
        for (const q of ["links", "rechts"] as const) if (Math.abs(h[q].vor ?? 0) > 1e-4) griff[q] = imRaum(pos, scale, this.kamera, h[q].zu, h[q].vor).toArray();
        for (const r of plan.requisiten ?? []) if (r.hand?.startsWith(`${c.who}.`)) {
          const q = r.hand.endsWith("links") ? "links" : "rechts", g = this.ding(id, r); griff[q] ??= imRaum(pos, scale, this.kamera, h[q].zu, IN_DER_HAND).toArray(); gehalten.add(r);
          g.position.set(...griff[q]!); if (h.rundum) g.quaternion.copy(haltQ(r, h[q].finger, Math.atan2(this.kamera.x - pos[0], this.kamera.z - pos[2]))); else g.rotation.z = (((r.dreh?.[2] ?? 0) + 180 - (h[q].finger ?? 180)) * Math.PI) / 180;
        }
        // die Karte steht am vordersten Fuß, sonst verschwände dessen Sohle im Boden
        const zu = this.kamera.clone().sub(new THREE.Vector3(...pos)).setY(0).normalize(), vorn = K.fuesse.map((x) => ({ x, d: (x.bei[0] - pos[0]) * zu.x + (x.bei[2] - pos[2]) * zu.z })).sort((l, r) => r.d - l.d)[0];
        (out.figuren ??= []).push({ name: `${this.def.key}-${c.who}-${ci}`, anzug: outfit, pos, scale, haltung: h, seed: 11 + ci * 7, licht: L, anker: griff, ...(vorn.d > 0 && { vorn: vorn.x.bei }), zusatzlicht: this.figurLicht(id, c, outfit, imRaum(pos, scale, this.kamera, gelenke(h).kopf)) });
        const A = K.A;
        if (this.zustand) figurSchatten(out, K.fuesse.map((x) => { const z = 14 * SU * scale * x.zeh; return { bei: [x.bei[0] + A.r[0] * z, x.bei[1], x.bei[2] + A.r[2] * z] as V3, hoch: x.hoch }; }), scale, this.zustand.licht, this.zustand.kontakt, this.lampen());
        else for (const x of K.fuesse) { const z = 14 * SU * scale * x.zeh; contact(out, x.bei[0] + A.r[0] * z, x.bei[1] + 0.003, x.bei[2] + A.r[2] * z, 0.24 * scale * (1 - 0.6 * clamp01(x.hoch / 0.1))); }
        return;
      }
      out.places.push(personAt(`${this.def.key}-${c.who}-${ci}`, outfit, s.x, s.z, {
        mode: s.walking && s.mode !== "fall" ? "stroll" : s.mode, phase: q((f % 24) / 24), expr: s.expr, arms: s.walking ? undefined : s.arms,
        look: s.look, facing: s.facing, blink: blinkAt(f, 11 + ci * 7, s.swaps), light: L, seed: 11 + ci * 7,
        headTilt: Math.round(Math.sin(f * 0.11 + ci) * 2), hold: s.walking ? undefined : s.hold,
      }, undefined, (s.y ?? y) + this.floorAt(s.x, s.z), false, scale));
      if (this.zustand) figurSchatten(out, [-0.1, 0.1].map((d) => ({ bei: [s.x + d * scale, (s.y ?? y) + this.floorAt(s.x, s.z), s.z] as V3, hoch: 0 })), scale, this.zustand.licht, this.zustand.kontakt, this.lampen());
      else contact(out, s.x, (s.y ?? y) + this.floorAt(s.x, s.z) + 0.003, s.z, 0.5 * scale);
    });
    for (const [r, g] of this.dinge) g.visible = false;
    for (const r of plan.requisiten ?? []) if (r.bahn || r.straenge || r.tu) bewege(this.ding(id, r), r, f);
    for (const r of plan.requisiten ?? []) if (r.stand || r.lauf) this.ding(id, r).userData.werte = standAuf(r, f, zeit);
    for (const r of plan.requisiten ?? []) (this.ding(id, r).userData.leben as ((t: number) => void) | undefined)?.(f - this.beginn(id)); // Zeiger, Spulen
    for (const r of plan.requisiten ?? []) { const o = S?.lage(r); if (o) { const g = this.ding(id, r); g.position.set(...o.bei); g.quaternion.copy(o.q); } }
    for (const r of plan.requisiten ?? []) this.ding(id, r).visible = (!r.hand || gehalten.has(r)) && !(S?.lage(r) && weg.has(besitzer(r, f, zeit) ?? "")) && !(r.ab && f < einsatz(this.T, this.quelle(id), r.ab)) && !(r.bis && f >= einsatz(this.T, this.quelle(id), r.bis));
    if (this.zustand) for (const r of plan.requisiten ?? []) {
      const g = this.ding(id, r); if (!g.visible || r.hand || r.bahn || Math.abs(g.quaternion.x) + Math.abs(g.quaternion.z) > 0.12) continue; // liegend oder kippend: keine Standfläche
      const plaetze = [r.bei, ...(r.weg ?? []).map((x) => x.bei)].filter((x): x is V3 => Array.isArray(x)), s = (g.userData.stand ??= standflaeche(g)); if (s) dingSchatten(out, g.position.toArray() as V3, plaetze, s, this.zustand.licht, this.zustand.kontakt);
    }
    const crowd = this.def.crowd;
    if (crowd && plan.crowd) {
      const t = f - this.beginn(id), n = plan.crowd;
      for (let i = 0; i < n; i++) {
        const u = (i * 0.618) % 1, x = crowd.x[0] + (crowd.x[1] - crowd.x[0]) * u;
        const span = crowd.z[1] - crowd.z[0], z = crowd.z[0] + ((i / n) * span + t * 0.011) % span;
        const near = z > crowd.z[1] - span * 0.25;
        out.places.push(personAt(`${this.def.key}-crowd-${i}`, CROWD[i % CROWD.length], x, z, {
          mode: "stroll", phase: q(((t + i * 9) / (near ? 25 : 31)) % 1), expr: i % 4 ? "neutral" : "grin",
          blink: blinkAt(f, i + 40), light: L, seed: i + 40,
        }, undefined, crowd.y + this.floorAt(x, z), false, 0.84 + (i % 5) * 0.04));
        if (near) contact(out, x, crowd.y + this.floorAt(x, z) + 0.003, z, 0.45);
      }
    }
    return out;
  }
}

export const einsatz = (T: Timing, id: number, word: string, nth?: number) => T.beat(id, word, nth) - (word.startsWith("@") ? 0 : LEAD);
type Buehne = Pick<PlaceWorld, "def" | "T" | "people">;
/** Abstand eines gehaltenen Dings vor der Körperkarte. Handfläche und Finger bekommen eigene Karten dahinter und davor (spiel.ts) */
const IN_DER_HAND = 0.05;
/** `dauer` eines Haltungswechsels: ganze Bilder ab 1. Ein harter Wechsel ist 1, 0 wäre eine Teilung durch null */
export const dauerFehler = (d: unknown) => (d === undefined || (Number.isInteger(d) && (d as number) >= 1) ? null : `dauer ${typeof d === "number" ? d : JSON.stringify(d)} ist keine ganze Zahl ab 1 (sofort wechseln: 1)`);
/** Schritte einer spielenden Figur in zeitlicher Folge. Ein Wechsel, der in einen laufenden fällt, setzt auf dessen Zwischenstand
 *  auf, je Feld für sich (spielHaltung). `impuls` geht hin und zurück und hinterlässt nichts */
export const spielstand = (w: Pick<PlaceWorld, "T"> & { people?: Record<string, object> }, id: number, f: number, c: CastPlan): Stufe[] => {
  const on = (c.on ?? []).filter((ch) => ch.haltung).map((ch) => { const e = dauerFehler(ch.dauer); if (e) throw new Error(`"${c.who}": ${e}`); return { ch, at: einsatz(w.T, id, ch.word, ch.nth) + (ch.plus ?? 0) }; }).sort((a, b) => a.at - b.at);
  const lebt = c.bewegung === "natuerlich", eigen = ((w.people?.[c.who] ?? CAST[c.who]) as Anzug | undefined)?.wesen, sp = eigen === undefined ? {} : { spannung: wesenVon(eigen).spannung }, seed = [...c.who].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 997, 7), blick = new Set(on.filter(({ ch }) => ch.haltung!.blick !== undefined).map(({ at }) => at));
  return [{ neu: c.haltung!, u: 1, t: 1, ...(lebt && { natur: { seit: 0, dauer: 1, fuehrt: "kraft" as const, still: !!c.still, fest: false, f, seed, ...sp } }) }, ...on.filter(({ at }) => f >= at).map(({ ch, at }): Stufe => {
    const dauer = ch.dauer ?? 7, t = clamp01((f - at) / dauer);
    return { neu: ch.haltung!, t, u: ch.kurve ? KURVEN[ch.kurve](t) : t * t * (3 - 2 * t), ...(lebt && { natur: { seit: f - at, dauer, fuehrt: ch.fuehrt ?? (blick.has(at) ? "blick" : "kraft"), hol: ch.hol, still: !!ch.still, fest: ch.kurve !== undefined, f, seed, ...sp } }) };
  })];
};
export { spielHaltung };
/** position, face and arms of one cast member at frame f (changes apply at their word minus LEAD, or exactly on an "@ereignis") */
export const castState = (w: Buehne, id: number, f: number, c: CastPlan) => {
  const marks = w.def.marks, m0 = marks[c.at];
  let x = m0.x, z = m0.z, y: number | undefined = m0.y, walking = false;
  let expr = c.expr ?? "neutral", arms = c.arms ?? (["hang", "hang"] as [ArmPose, ArmPose]), look = c.look ?? 0;
  let facing = c.facing ?? m0.facing ?? 0, mode = c.mode ?? "stand", hidden = !!c.hidden;
  let hold: Hold | undefined = c.hold ?? w.people[c.who]?.hold ?? CAST[c.who]?.hold;
  const swaps: number[] = [];
  for (const ch of c.on ?? []) {
    const at = einsatz(w.T, id, ch.word, ch.nth) + (ch.plus ?? 0);
    if (ch.expr) swaps.push(at);
    if (f < at) continue;
    if (ch.expr) expr = ch.expr;
    if (ch.arms) arms = ch.arms;
    if (ch.look !== undefined) look = ch.look;
    if (ch.facing !== undefined) facing = ch.facing;
    if (ch.mode) mode = ch.mode;
    if (ch.hide) hidden = true;
    if (ch.show) hidden = false;
    if (ch.hold !== undefined) hold = ch.hold || undefined;
    if (ch.walk) {
      const to = marks[ch.walk], d = Math.hypot(to.x - x, to.z - z), dur = ch.dur ?? Math.max(12, Math.round(d / 0.035));
      const u = clamp01((f - at) / dur);
      walking = u < 1;
      if (walking) facing = Math.abs(to.x - x) > 0.05 ? (to.x > x ? 1 : -1) : facing;
      x += (to.x - x) * u; z += (to.z - z) * u;
      const ty = to.y ?? 0, fy = y ?? 0;
      y = fy + (ty - fy) * u;
    }
  }
  if (c.haltung) { const o = standort(w as never, id, f, c); [x, , z] = o.pos; y = o.pos[1]; walking = o.geht; }
  return { x, z, y, walking, expr, arms, look, facing, mode, hidden, swaps, hold };
};

const nichts: unknown = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nichts), apply: () => nichts, set: () => true });
const griffe = new Map<string, { kopf: number; brust: number; hand_l: [number, number]; hand_r: [number, number] }>();
export const KOERPER = ["kopf", "brust", "hand_l", "hand_r", "fuss"] as const;
/** body parts of a standing person in metres from the feet, taken from the drawing itself (drawn once onto nothing).
 *  hand_l and hand_r are left and right in the picture. The card always faces the camera, so sideways = screen sideways. */
const koerper = (o: Outfit, fo: FrontOpts) => {
  const key = JSON.stringify([o, fo]); let k = griffe.get(key);
  if (!k) {
    let kopf = 0, brust = 0;
    bodyFront(new Pen(nichts as CanvasRenderingContext2D), o, { ...fo, deco: (_p, at) => { brust = at.torsoBot - at.Tb; }, decoHead: (_p, at) => { kopf = at.hc; } });
    const m = (y: number) => (975 - y) * SU, h = (i: number): [number, number] => (lastHands[i] ? [(lastHands[i][0] - 300) * SU, m(lastHands[i][1])] : [0, m(brust)]);
    k = { kopf: m(kopf), brust: m(brust), hand_l: h(0), hand_r: h(1) }; griffe.set(key, k);
  }
  return k;
};
/** "wer.kopf" and the like at frame f. Sideways offsets of hands need the camera, so here they count as centred (offset
 *  returned apart); moving floors (def.floor) are only known to a built world, pass it as `welt`. */
export const koerperpunkt = (w: Buehne, id: number, f: number, c: CastPlan, teil: string, welt?: PlaceWorld): { pos: V3; seit: number; weg: boolean } => {
  const s = castState(w, id, f, c), m0 = w.def.marks[c.at], k = (c.scale ?? 1) * (m0.scale ?? 1);
  if (c.haltung) { // Gelenke statt Pose; eine Hand an einem Ding liegt dort, wo das Ding liegt
    const W = w as unknown as Spielort, boden = (x: number, z: number) => welt?.floorAt(x, z) ?? 0, K = koerperVon(W, id, f, c, boden), ort = ([x, y]: readonly number[]) => ({ pos: [K.pos[0], K.pos[1] + (975 - y) * SU * k, K.pos[2]] as V3, seit: (x - 300) * SU * k });
    if (teil.startsWith("hand")) { const q = teil === "hand_l" ? "links" : "rechts", S = auftritt(W, id, f, boden); return { ...feldMischen(spielstand(w, id, f, c), q, (h) => { const an = h[q]?.an; return an === undefined ? ort(haltungAus(h)[q].zu) : { pos: S.ort(an), seit: 0 }; }), weg: s.hidden }; }
    const g = gelenke(K.roh);
    return { ...ort(teil === "kopf" ? g.kopf : teil === "brust" ? g.ruecken(0.6) : [300, 975]), weg: s.hidden };
  }
  const g = koerper(w.people[c.who] ?? CAST[c.who], { mode: s.walking && s.mode !== "fall" ? "stroll" : s.mode, arms: s.walking ? undefined : s.arms, seed: 1 });
  const [seit, hoch] = teil === "hand_l" || teil === "hand_r" ? g[teil] : [0, teil === "kopf" ? g.kopf : teil === "brust" ? g.brust : 0];
  return { pos: [s.x, (s.y ?? m0.y ?? 0) + (welt?.floorAt(s.x, s.z) ?? 0) + hoch * k, s.z], seit: seit * k, weg: s.hidden };
};

/** the reference films with a normal lens at eye level: an angle wider than LENS degrees keeps its framing at the
 * look point but the camera moves back and narrows (less wide-angle distortion, 2026-12-13); inside a room only as far
 * as the room box allows */
export const LENS = 42;
const ROOM: [number, number, number, number] = [-3.8, 3.8, 2.9, 2.9];
export const lens = (def: PlaceDef, a: { pos: V3; look: V3; fov: number }): { pos: V3; fov: number } => {
  if (a.fov <= LENS) return { pos: a.pos, fov: a.fov };
  const rad = (d: number) => (d * Math.PI) / 360;
  let k = Math.tan(rad(a.fov)) / Math.tan(rad(LENS));
  const box = def.cam?.box === undefined ? ROOM : def.cam.box;
  const d = a.pos.map((p, i) => p - a.look[i]);
  if (box) {
    const lim = (p: number, dp: number, lo: number, hi: number) => (dp > 1e-6 ? (hi - p) / dp : dp < -1e-6 ? (lo - p) / dp : Infinity);
    // largest extra factor e so that look + d * (1 + e) stays inside the box
    const e = Math.min(lim(a.pos[0], d[0], box[0], box[1]), lim(a.pos[2], d[2], -99, box[2]), lim(a.pos[1], d[1], -99, box[3]));
    k = Math.max(1, Math.min(k, 1 + Math.max(0, e)));
  }
  const fov = (360 / Math.PI) * Math.atan(Math.tan(rad(a.fov)) / k);
  return { pos: a.look.map((l, i) => l + d[i] * k) as V3, fov };
};

const BEAT_GAP = 30, BEAT_DUR = 32, BEAT_FIRST = 18, BEAT_TAIL = 22;
const BEAT_YAW = [20, -16, 24, -22, 14, -19];
const BEAT_NEAR = [0.86, 0.95, 0.82, 0.92, 0.9, 0.84];
const BEAT_RISE = [0.07, -0.05, 0.1, 0.0, -0.06, 0.08];
/** small pan of the look point (metres, sideways in camera space) so the subject shifts in frame like a reframe */
const BEAT_PAN = [0.18, -0.15, 0.05, 0.22, -0.2, 0.1];

/** shot camera from the plan's angle list: first angle at the shot start, "name@Wort" moves on that word */
export const shotCam = (def: PlaceDef, id: number, plan: ShotPlan, T: Timing, prevAngle?: string): ShotCam => {
  const names = Object.keys(def.angles).filter((n) => !def.angles[n].neu);
  let auto = names[(id - 1) % names.length];
  if (auto === prevAngle) auto = names[id % names.length];
  const list = plan.cam?.length ? plan.cam : [auto];
  const keys = list.map((entry, i) => {
    const [main, how] = entry.split("|"), [name, word] = main.split("@"), a = def.angles[name];
    const f = i === 0 || !word ? T.A(id) + (i ? 20 * i : 0) : T.beat(id, word) - LEAD - (how === "cut" ? 0 : 6);
    return { f, dur: how === "cut" ? undefined : how === "whip" ? 10 : 22, cut: how === "cut", whip: how === "whip",
      ...lens(def, a), look: [...a.look] as V3, focus: a.focus, blur: a.blur ?? 5 };
  });
  // beat moves (motion.md, 2026-12-13: Rick's camera moves on 65 % of frames, ~6 eased glides per 10 s, ~23 f each, peak
  // ~14 px/f; ours held still 89 %): on phrase starts during a hold the camera glides a little around the look point
  // (orbit + small push), alternating sides, so every phrase gets its own framing without a cut.
  if (def.cam?.beats !== false && plan.beats !== false && T.phrases) {
    const fixed = keys.map((k) => k.f).sort((a, b) => a - b), end = T.B(id);
    const box = def.cam?.box === undefined ? ROOM : def.cam.box;
    let last = keys[0].f, n = (id * 3) % BEAT_YAW.length;
    const cand = [...new Set([...T.phrases(id), ...(T.wordStarts?.(id) ?? [])])].sort((a, b) => a - b);
    for (const w of cand) {
      const f = w - LEAD - 4, prev = Math.max(last, ...fixed.filter((x) => x <= f)), next = fixed.find((x) => x > f) ?? end;
      const gap = prev === keys[0].f ? BEAT_FIRST : BEAT_GAP;
      if (f - prev < gap || Math.min(next, end) - f < BEAT_TAIL) continue;
      const base = [...keys].filter((k) => k.f <= f && !(k as { beat?: boolean }).beat).pop() ?? keys[0];
      const yaw = (BEAT_YAW[n % BEAT_YAW.length] * Math.PI) / 180, near = BEAT_NEAR[n % BEAT_NEAR.length], rise = BEAT_RISE[n % BEAT_RISE.length];
      n++;
      const d = base.pos.map((v, i) => v - base.look[i]), c = Math.cos(yaw), sn = Math.sin(yaw);
      const pos: V3 = [base.look[0] + (d[0] * c + d[2] * sn) * near, base.look[1] + d[1] * near + rise, base.look[2] + (-d[0] * sn + d[2] * c) * near];
      const hz = Math.hypot(d[0], d[2]) || 1, pan = BEAT_PAN[n % BEAT_PAN.length];
      const look: V3 = [base.look[0] + (d[2] / hz) * pan, base.look[1], base.look[2] - (d[0] / hz) * pan];
      if (box) { pos[0] = Math.max(box[0] + 0.15, Math.min(box[1] - 0.15, pos[0])); pos[2] = Math.min(box[2] - 0.1, pos[2]); pos[1] = Math.min(box[3] - 0.15, pos[1]); }
      keys.push({ ...base, f, dur: BEAT_DUR, cut: false, whip: false, pos, look, beat: true } as (typeof keys)[number]);
      last = f;
    }
    keys.sort((a, b) => a.f - b.f);
  }
  const first = def.angles[list[0].split("|")[0].split("@")[0]];
  const words = (ws?: string[]) => (ws ?? []).map((w) => T.beat(id, w));
  return {
    keys, cInf: keys.map((k) => k.blur),
    creep: def.cam?.creep ?? 0.0014, noArrive: def.cam?.arrive === false, direct: false,
    drift: first.drift, punch: words(plan.punch), kicks: words(plan.kick),
  };
};
