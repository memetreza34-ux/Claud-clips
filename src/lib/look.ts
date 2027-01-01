// Look und Licht neuer Clips. Handbuch: docs/LICHT.md. Eine Stelle entscheidet, in dieser Reihenfolge (später gewinnt):
//   1. Look-Profil ("look" im Plan)  2. Stimmung ("light")  3. Sonne des Orts  4. Abweichung der Einstellung ("licht", mit "wechsel")
// Ob ein Ort innen liegt, ändert nichts: Dunkle Räume wählt man. Alte Clips laufen ohne Lichtplan unverändert über room.ts.
import * as THREE from "three";
import { LIGHTS, LOOK, type LightPreset } from "../videos/pigeon/lights";
import { GRADES, type GradeEffect, type GradeParams } from "../videos/pigeon/grade";
import type { AtmosLook } from "./atmos";
import type { PoolLook } from "./pool";
import type { Anker, Regie } from "./regie";
import { INSIDE, LAMP_INSIDE, LOOK_NIGHT } from "./room";

export type Stimmung = "day" | "golden" | "night" | "warm";
type RGB = [number, number, number];
/** alles, was Welt, Figuren und Nachbearbeitung für ein Bild brauchen */
export type Zustand = {
  licht: LightPreset; himmel: { c: string[]; e: number[] }; wolken: "day" | "golden" | "night"; wolkenDeckung: number; scheibe: number;
  bounce: RGB; sat: number; lampen: number; /** Lampen treffen Figuren */ figurLampen: number; figurHell: number; /** Regler für figurlicht.ts, 1 = Standard */ figurFuell?: number; figurKante?: number; /** Figuren werfen einen Schlagschatten */ figurWirft: boolean; /** Kontakt-, Lampen- und Eckenschatten, 0 = keine */ kontakt: number;
  /** Fenster von innen: Farbe draußen, Tageslicht das hereinfällt (1 = wie gebaut), Nachtbild (Mond, helle Fenster gegenüber) */ fenster: { farbe: string; licht: number; nacht: number };
  belichtung: number; saettigung: number; bloom: number; vignette: { offset: number; darkness: number }; grade: GradeParams; pool: PoolLook; dunst: AtmosLook;
};
export type LookProfil = { name: string; zweck: string; /** hat Arman diesen Look am fertigen Bild angenommen? */ stand: string; stimmungen: Record<Stimmung, Zustand & { sonne: [number, number] }> };

// ---------- Profile ----------
// Werte des Wal-Videos, abgeschrieben aus src/videos/whalefull (room.ts, WhaleFull.tsx). tests/look.test.mjs vergleicht sie mit dem Original.
const WAL_WARM: LightPreset = { ...LIGHTS.day, az: 70, el: 24, lit: [1.62, 1.3, 0.98], shade: [0.3, 0.27, 0.48], lift: [0.06, 0.05, 0.13],
  charTint: [1.0, 0.93, 0.85], charShade: 0.86, sideTint: [0.9, 0.86, 0.98], sunCol: "#ffc27a", sunI: 2.6, sky: "#9fc4ff", ground: "#6c5fa8", hemiI: 0.55 };
const WAL_ABEND: LightPreset = { ...LIGHTS.golden, el: 28, lit: [1.5, 1.12, 0.8], shade: [0.4, 0.35, 0.46], lift: [0.08, 0.07, 0.09],
  charTint: [1.0, 0.9, 0.8], charShade: 0.88, sideTint: [0.92, 0.88, 0.94], sunCol: "#ffd9a8", sunI: 2.6, sky: "#f3d9c0", hemiI: 0.6, fog: "#e9c9a8", actorShadow: false };
const WAL_NACHT: LightPreset = { ...LIGHTS.day, el: 35, lit: [1.3, 1.06, 0.82], shade: [0.15, 0.19, 0.44], lift: [0.03, 0.05, 0.13],
  charTint: [0.8, 0.84, 1.05], charShade: 0.82, sideTint: [0.74, 0.8, 1.0], sunCol: "#ffd6a0", sunI: 2.3, sky: "#3a4f8a",
  ground: "#2a2440", hemiI: 0.35, fog: "#1e2a55", actorShadow: false };
const HELL: Record<Stimmung, LightPreset> = { day: LIGHTS.day, warm: WAL_WARM, golden: WAL_ABEND, night: WAL_NACHT };

/** Nacht mit Lampen: schwaches blaues Mondlicht statt einer zweiten warmen Sonne. Warm ist nur, was eine Lampe trifft. */
const LAMPEN_NACHT: LightPreset = { ...INSIDE.night, lit: [0.08, 0.13, 0.34], shade: [0.04, 0.065, 0.19], lift: [0.004, 0.008, 0.03], charTint: [0.72, 0.82, 1.08], sideTint: [0.7, 0.78, 1.0], sunCol: "#9db8ff", sunI: 0.8 };
const FENSTER: Record<Stimmung, Zustand["fenster"]> = { day: { farbe: "#bfe3ff", licht: 1, nacht: 0 }, warm: { farbe: "#cfe8ff", licht: 1, nacht: 0 }, golden: { farbe: "#ffc78c", licht: 0.8, nacht: 0 }, night: { farbe: "#1b2a5c", licht: 0, nacht: 1 } };

/** Nachbearbeitung des Wals. Gilt für jede Stimmung: Tag und Nacht unterscheiden sich durch Licht, nicht durch Regler am Ende. */
const bild = () => ({ belichtung: 1, saettigung: 0.12, bloom: 0.5, vignette: { offset: 0.32, darkness: 0.42 }, grade: GRADES.day,
  pool: { strength: 0, radius: 0.6, shade: [1, 1, 1] as RGB, warm: [1, 1, 1] as RGB }, dunst: { haze: [0, 0, 0] as RGB, near: 1, far: 2, max: 0 } });
// Der Wal hatte keinen gemeinsamen Himmel. Farben und Wolken je Stimmung stammen aus der neuen Engine.
const HIMMEL = { day: LOOK.day.sky, warm: LOOK.day.sky, golden: LOOK.golden.sky, night: LOOK_NIGHT.sky };
const profil = (name: string, zweck: string, stand: string, licht: Record<Stimmung, LightPreset>, lampen: Record<Stimmung, number>, figur: Record<Stimmung, [hell: number, lampen: number]>): LookProfil => ({
  name, zweck, stand, stimmungen: Object.fromEntries((Object.keys(HELL) as Stimmung[]).map((s) => [s, {
    ...bild(), licht: licht[s], himmel: HIMMEL[s], wolken: s === "golden" || s === "night" ? s : "day", wolkenDeckung: 1, scheibe: s === "golden" ? 1 : 0,
    bounce: [0, 0, 0] as RGB, sat: LOOK.day.sat * 1.1, lampen: lampen[s], figurHell: figur[s][0], figurLampen: figur[s][1], figurWirft: true, kontakt: 1, fenster: FENSTER[s],
    sonne: [s === "golden" ? 40 : s === "night" ? -35 : licht[s].az, licht[s].el] as [number, number],
  }])) as LookProfil["stimmungen"],
});
/** auch verschachtelt gesperrt: Ein Profil gehört allen Clips */
const fest = <T>(o: T): T => { if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(fest); } return o; };
const kopie = <T>(o: T): T => structuredClone(o);

export const PROFILE: Record<string, LookProfil> = fest(kopie({
  wal: profil("wal", "hell, kräftig, freundlich, drinnen wie draußen", "Werte des Wal-Videos, das Arman gefallen hat; in der neuen Engine noch nicht am Bild geprüft", HELL, { day: 1, warm: 1, golden: 1, night: 1 }, { day: [1, 0], warm: [1, 0], golden: [1, 0], night: [1, 0] }),
  lampen: profil("lampen", "dunkler Raum, den sichtbare Lampen ausleuchten, auch auf Gesichtern", "Vorschlag, von Arman noch nicht angenommen", { ...INSIDE, night: LAMPEN_NACHT }, { day: LAMP_INSIDE, warm: LAMP_INSIDE, golden: LAMP_INSIDE, night: 0.8 }, { day: [1, 0.5], warm: [1, 0.5], golden: [1, 0.5], night: [0.36, 0.55] }),
}));

// ---------- Plan ----------
/** Abweichung vom Profil. Jeder Wert ist freiwillig. Belichtung, Bloom und Sättigung fehlen absichtlich: Sie ersetzen kein Licht. */
export type LichtWerte = {
  /** [Seite, Höhe] in Grad: 0 = Gegenlicht, 90 = von rechts, -90 = von links, 180 = hinter der Kamera. Bezug ist die erste Einstellung am Ort */ sonne?: [number, number];
  /** Hauptlicht auf Welt und Dingen, 1 = Profil */ staerke?: number;
  /** Helligkeit der Schatten in der Welt, 1 = Profil, kleiner = mehr Kontrast */ schattenhell?: number;
  /** Lampen auf Wänden und Dingen, 1 = wie am Ort gebaut */ lampen?: number;
  /** Schatten, wo sich etwas berührt: unter Füßen, in Ecken, weg von Lampen. 1 = Profil, 0 = keine */ kontakt?: number;
  /** Dunst trennt Ebenen: beginnt bei ab, voll bei bis (Meter ab Kamera), max = Anteil. null = keiner */ dunst?: { ab: number; bis: number; max: number } | null;
  figur?: { /** ganze Figur, 1 = Profil */ hell?: number; /** was im Schlagschatten übrig bleibt, 1 = kein Schatten */ schattenhell?: number; /** Verlauf zur Schattenseite, 1 = Profil */ verlauf?: number; /** Lampen auf Figuren, 0 = keine */ lampen?: number; /** nur mit "figuren": "C": Fülllicht und Lichtkante, 1 = Standard, 0 = aus */ fuell?: number; kante?: number;
    /** Figur wirft einen Schlagschatten, sonst ja */ wirft?: boolean };
};
export type LichtWechsel = LichtWerte & { ab: Anker; /** Bilder */ dauer?: number; bis?: Anker; auf?: Stimmung; look?: string };
export type SzenenLicht = LichtWerte & { /** geplante Änderung innerhalb der Einstellung */ wechsel?: LichtWechsel[] };
type LichtShot = { place: string; look?: string; licht?: SzenenLicht; bewusst?: string[] };
export type LichtPlanDaten = { look?: string; shots: LichtShot[] };
type Sonne = { winkel: [number, number]; fest: boolean };
export type Stand = { z: Zustand; von: Sonne; nach: Sonne; u: number; /** Einstellung, deren erste Kamera die Sonnenwinkel festlegt */ achse: number };
export type LichtPlan = { look: string; stand: (id: number, f: number) => Stand; protokoll: { id: number; look: string; light: Stimmung; licht?: SzenenLicht; wechsel: [number, number][] }[] };

const GRENZEN: Record<string, [number, number]> = { staerke: [0.1, 2], schattenhell: [0.1, 3], lampen: [0, 4], kontakt: [0, 1.5], hell: [0.3, 1.2], "figur.schattenhell": [0.2, 1], verlauf: [0, 4], "figur.lampen": [0, 2], fuell: [0, 1.5], kante: [0, 2] };
const WERTE = ["sonne", "staerke", "schattenhell", "lampen", "kontakt", "dunst", "figur"], FIGUR = ["hell", "schattenhell", "verlauf", "lampen", "wirft", "fuell", "kante"];
const zahl = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const gleich = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const pruefe = (wo: string, o: LichtWerte, extra: string[], f0: (t: string) => void) => {
  if (!o || typeof o !== "object" || Array.isArray(o)) { f0(`${wo}: muss { … } sein`); return; }
  const feld = (w: string, x: object, da: string[]) => Object.keys(x).filter((k) => !da.includes(k)).forEach((k) => f0(`${w}: Feld „${k}“ gibt es nicht (da: ${da.join(", ")})`));
  const wert = (w: string, k: string, v: unknown, g = GRENZEN[k]) => { if (v !== undefined && (!zahl(v) || v < g[0] || v > g[1])) f0(`${w}: ${k.split(".").pop()} muss eine Zahl von ${g[0]} bis ${g[1]} sein, ist ${v}`); };
  feld(wo, o, [...WERTE, ...extra]);
  for (const k of ["staerke", "schattenhell", "lampen", "kontakt"] as const) wert(wo, k, o[k]);
  if (o.sonne !== undefined && !(Array.isArray(o.sonne) && o.sonne.length === 2 && o.sonne.every(zahl) && Math.abs(o.sonne[0]) <= 180 && o.sonne[1] >= 3 && o.sonne[1] <= 88)) f0(`${wo}: sonne ist [Seite -180 bis 180, Höhe 3 bis 88], ist ${JSON.stringify(o.sonne)}`);
  if (o.dunst) { const d = o.dunst; feld(`${wo}, dunst`, d, ["ab", "bis", "max"]); if (![d.ab, d.bis, d.max].every(zahl) || d.ab < 0 || d.bis <= d.ab || d.max < 0 || d.max > 1) f0(`${wo}: dunst braucht 0 <= ab < bis (Meter) und max von 0 bis 1`); }
  if (o.figur !== undefined) {
    if (!o.figur || typeof o.figur !== "object") { f0(`${wo}, figur: muss { … } sein`); return; }
    feld(`${wo}, figur`, o.figur, FIGUR); const F = o.figur;
    wert(`${wo}, figur`, "hell", F.hell); wert(`${wo}, figur`, "figur.schattenhell", F.schattenhell); wert(`${wo}, figur`, "verlauf", F.verlauf); wert(`${wo}, figur`, "figur.lampen", F.lampen); wert(`${wo}, figur`, "fuell", F.fuell); wert(`${wo}, figur`, "kante", F.kante);
    if (F.wirft !== undefined && typeof F.wirft !== "boolean") f0(`${wo}, figur: wirft ist true oder false`);
  }
};

type Wahl = LichtWerte & { look: string; light: Stimmung };
/** Profil plus Abweichungen. Rechnet immer auf einer Kopie. */
export const loese = (w: Wahl): { z: Zustand; sonne: Sonne } => {
  const { sonne, ...z } = kopie(PROFILE[w.look].stimmungen[w.light]), L = z.licht, F = w.figur ?? {}, mal = (v: RGB, k: number) => v.map((x) => x * k) as RGB;
  const st = w.staerke ?? 1, sh = w.schattenhell ?? 1;
  L.lit = mal(L.lit, st); L.sunI *= st; L.shade = mal(L.shade, sh); L.lift = mal(L.lift, sh);
  z.lampen *= w.lampen ?? 1; z.kontakt *= w.kontakt ?? 1; z.figurLampen = F.lampen ?? z.figurLampen; z.figurHell *= F.hell ?? 1;
  L.charShade = F.schattenhell ?? L.charShade; L.charGrad *= F.verlauf ?? 1; L.bodyGrad *= F.verlauf ?? 1; z.figurWirft = F.wirft ?? z.figurWirft; z.figurFuell = F.fuell ?? 1; z.figurKante = F.kante ?? 1;
  // Dunst in der Farbe des Horizonts, damit ferne Flächen im Himmel verschwinden und nicht in einem fremden Grau
  const h = new THREE.Color(z.himmel.c[0]); z.dunst = { haze: [h.r, h.g, h.b], near: w.dunst?.ab ?? 1, far: w.dunst?.bis ?? 2, max: w.dunst?.max ?? 0 };
  return { z, sonne: { winkel: w.sonne ?? sonne, fest: !!w.sonne } };
};

/** Zwischenstand zweier Zustände. Farben mischen linear, sonst würde die Mitte zu dunkel. */
export const mische = (a: Zustand, b: Zustand, u: number): Zustand => {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const m = (x: unknown, y: unknown): unknown => {
    if (zahl(x) && zahl(y)) return x + (y - x) * u;
    if (typeof x === "string" && typeof y === "string" && x !== y && x[0] === "#") return `#${new THREE.Color(x).lerp(new THREE.Color(y), u).getHexString()}`;
    if (Array.isArray(x)) return x.map((v, i) => m(v, (y as unknown[])[i]));
    if (x && typeof x === "object") return Object.fromEntries(Object.keys(x).map((k) => [k, m((x as Record<string, unknown>)[k], (y as Record<string, unknown>)[k])]));
    return u < 0.5 ? x : y;
  };
  const z = m(a, b) as Zustand;
  // Wolken sind gemalte Bilder und lassen sich nicht mischen: Sie verblassen und kommen neu
  if (a.wolken !== b.wolken) z.wolkenDeckung = Math.abs(1 - 2 * u);
  // ohne Dunst haben ab und bis keine Bedeutung, sie dürfen nicht mitwandern
  if (!a.dunst.max || !b.dunst.max) { const d = a.dunst.max ? a.dunst : b.dunst; z.dunst = { ...z.dunst, near: d.near, far: d.far }; }
  return z;
};
const weich = (u: number) => u * u * (3 - 2 * u);

/** Lichtplan des ganzen Clips. undefined, wenn der Plan kein "look" nennt (dann gilt das alte Engine-Licht). */
export const lichtplan = (plan: LichtPlanDaten, T: Regie): LichtPlan | undefined => {
  const fehler: string[] = [], f0 = (t: string) => { fehler.push(t); }, namen = Object.keys(PROFILE).join(", "), lookDa = (l: unknown, wo: string) => (typeof l === "string" && Object.hasOwn(PROFILE, l) ? true : (f0(`${wo}: look „${l}“ gibt es nicht (${namen})`), false));
  if (plan.look === undefined) {
    plan.shots.forEach((s, i) => { if (s.look !== undefined || s.licht !== undefined) f0(`Einstellung ${i + 1}: look und licht brauchen „look“ im Plan (${namen})`); });
    if (fehler.length) throw new Error("shots.json, Licht:\n" + fehler.join("\n"));
    T.hinweise.push(`kein „look“ im Plan: Es gilt das alte Engine-Licht, Räume werden automatisch abgedunkelt (docs/LICHT.md)`);
    return undefined;
  }
  lookDa(plan.look, "Plan");
  type Stufe = { a: number; b: number; w: Wahl; z: Zustand; sonne: Sonne };
  const stufen: Stufe[][] = [], ende = (id: number) => { let e = id; while (T.QUELLE[e] === id) e++; return T.B(e); };
  plan.shots.forEach((s, i) => {
    const id = i + 1, wo = `Einstellung ${id}, licht`;
    stufen.push([]);
    if (T.QUELLE[i] !== id) { for (const k of ["look", "licht"] as const) if (s[k] !== undefined) f0(`Einstellung ${id}: ${k} kommt mit weiter von der Einstellung davor. Änderungen dort als „wechsel“ eintragen`); return; }
    if (s.look !== undefined) lookDa(s.look, `Einstellung ${id}`);
    if (s.licht !== undefined && (!s.licht || typeof s.licht !== "object" || Array.isArray(s.licht))) { f0(`${wo}: muss { … } sein`); return; }
    const { wechsel = [], ...werte } = s.licht ?? {};
    pruefe(wo, werte, [], f0);
    if (!Array.isArray(wechsel)) { f0(`${wo}: wechsel ist eine Liste`); return; }
    const plaene = wechsel.map((c, k) => {
      const w2 = `${wo}, wechsel ${k + 1}`; pruefe(w2, c, ["ab", "dauer", "bis", "auf", "look"], f0);
      if (!c || typeof c !== "object") return null;
      if (c.look !== undefined) lookDa(c.look, w2);
      if (c.auf !== undefined && !Object.hasOwn(HELL, c.auf)) f0(`${w2}: auf „${c.auf}“ gibt es nicht (${Object.keys(HELL).join(", ")})`);
      if (c.figur?.wirft !== undefined) f0(`${w2}: wirft kann nicht weich wechseln, bitte in licht der Einstellung angeben`);
      if ((c.dauer === undefined) === (c.bis === undefined)) { f0(`${w2}: dauer (Bilder) oder bis angeben. Ein Schalter, der umspringt, ist dauer 1`); return null; }
      if (c.dauer !== undefined && (!Number.isInteger(c.dauer) || c.dauer < 1)) { f0(`${w2}: dauer muss eine ganze Zahl ab 1 sein`); return null; }
      try { const a = T.frame(c.ab, w2); return { a, b: c.bis === undefined ? a + c.dauer! : T.frame(c.bis, `${w2}, bis`), w2 }; } catch (e) { f0((e as Error).message); return null; }
    });
    let bis = T.A(id); const E = ende(id);
    for (const p of plaene) if (p) {
      if (p.b <= p.a) f0(`${p.w2}: endet (Bild ${p.b}) nicht nach seinem Beginn (Bild ${p.a})`);
      if (p.a < bis) f0(`${p.w2}: beginnt bei Bild ${p.a}, vorher ist bis Bild ${bis} ${bis === T.A(id) ? "eine andere Einstellung zu sehen" : "noch ein Wechsel im Gang"}`);
      if (p.b > E) f0(`${p.w2}: ist erst bei Bild ${p.b} fertig, die Bühne endet bei Bild ${E}`);
      bis = p.b;
    }
    if (fehler.length) return;
    let w: Wahl = { look: s.look ?? plan.look!, light: T.LICHT[i], ...werte };
    const stufe = (a: number, b: number) => stufen[i].push({ a, b, w, ...loese(w) });
    stufe(0, 0);
    wechsel.forEach(({ ab: _a, dauer: _d, bis: _b, auf, look, ...neu }, k) => {
      const alt = w; w = { ...w, ...(look ? { look } : {}), ...(auf ? { light: auf } : {}), ...neu, ...(neu.figur || w.figur ? { figur: { ...w.figur, ...neu.figur } } : {}) };
      if (gleich(alt, w)) T.hinweise.push(`${wo}, wechsel ${k + 1}: ändert nichts`);
      stufe(plaene[k]!.a, plaene[k]!.b);
    });
    for (const x of stufen[i]) {
      if ((x.w.staerke ?? 1) < 0.7 && x.w.figur?.hell === undefined) T.hinweise.push(`${wo}: Hauptlicht auf ${x.w.staerke}, die Figuren bleiben gleich hell. Absicht? Sonst figur.hell angeben`);
      if (x.w.sonne && Math.abs(x.w.sonne[0]) > 105) T.hinweise.push(`${wo}: Sonne steht bei ${x.w.sonne[0]}° fast hinter der Kamera, alles Sichtbare liegt im Licht und wirkt flach`);
    }
  });
  if (fehler.length) throw new Error("shots.json, Licht:\n" + fehler.join("\n"));

  const achse = plan.shots.map((s) => plan.shots.findIndex((x) => x.place === s.place) + 1), vektor = ([az, el]: [number, number]) => new THREE.Vector3().setFromSphericalCoords(1, ((90 - el) * Math.PI) / 180, (az * Math.PI) / 180);
  plan.shots.forEach((s, i) => { // springt das Licht am Schnitt, ohne dass sich die Stimmung ändert?
    if (!i || T.QUELLE[i] !== i + 1 || plan.shots[i - 1].place !== s.place || s.bewusst?.includes("licht")) return;
    const v = stufen[T.QUELLE[i - 1] - 1].slice(-1)[0], n = stufen[i][0]; if (v.w.light !== n.w.light || v.w.look !== n.w.look) return;
    const grad = v.sonne.fest === n.sonne.fest ? (vektor(v.sonne.winkel).angleTo(vektor(n.sonne.winkel)) * 180) / Math.PI : NaN;
    if (grad > 25) T.hinweise.push(`Einstellung ${i + 1}: Das Sonnenlicht springt am Schnitt um ${Math.round(grad)}° (selber Ort, selbe Stimmung)`);
    if (Number.isNaN(grad)) T.hinweise.push(`Einstellung ${i + 1}: Sonne einmal aus dem Plan, einmal vom Ort oder Profil. Das Licht kann am Schnitt springen`);
  });
  const stand = (id: number, f: number): Stand => {
    const S = stufen[T.QUELLE[id - 1] - 1]; if (!S) throw new Error(`Licht: Einstellung ${id} gibt es nicht`);
    let k = 0; while (k + 1 < S.length && f >= S[k + 1].a) k++;
    const n = S[k], v = S[Math.max(0, k - 1)], u = k ? weich(Math.min(1, (f - n.a) / (n.b - n.a))) : 1;
    return { z: mische(v.z, n.z, u), von: v.sonne, nach: n.sonne, u, achse: achse[id - 1] };
  };
  return { look: plan.look, stand, protokoll: plan.shots.flatMap((s, i) => (stufen[i].length ? [{ id: i + 1, look: s.look ?? plan.look!, light: T.LICHT[i], ...(s.licht ? { licht: s.licht } : {}), wechsel: stufen[i].slice(1).map((x) => [x.a, x.b] as [number, number]) }] : [])) };
};

// ---------- Nachbearbeitung ----------
type Regler = { sat: { saturation: number }; bloom: { intensity: number }; vig: { offset: number; darkness: number }; grade: GradeEffect };
/** stellt die Effekte in CodeShort auf diesen Zustand. Hängt nur von z ab, nicht vom Bild davor. */
export const nachbearbeiten = (fx: Regler, gl: { toneMappingExposure: number }, z: Zustand) => {
  gl.toneMappingExposure = z.belichtung; fx.sat.saturation = z.saettigung; fx.bloom.intensity = z.bloom;
  fx.vig.offset = z.vignette.offset; fx.vig.darkness = z.vignette.darkness; fx.grade.set(z.grade); fx.grade.amount = 1;
};
