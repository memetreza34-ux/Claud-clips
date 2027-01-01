// Turns a clip's shots.json into sets: one PlaceWorld per library place, cameras from the angle names, cast from the
// plan. A plan with "fassung": 2 (docs/REGIE.md) gets exactly the planned cameras and cuts; older plans keep their automatic
// moves and crossfades. Checks the plan first and stops with one clear list of every unknown place, angle, mark, person or word.
import { alsD } from "../lib/figur_d";
import { alsE } from "../lib/figur_e";
import { Kit } from "../videos/pigeon/build";
import { OwnSet } from "../lib/CodeShort";
import { ShotCam, ShotRow, camOf, dofOf } from "../lib/room";
import { Bild, Fahrt, KURVEN, fahrt, kameras } from "../lib/kamera";
import type { Regie } from "../lib/regie";
import type { Anzug } from "../lib/figur";
import { lichtplan } from "../lib/look";
import { ROLLEN } from "../lib/figurlicht";
import { REQUISITEN, requisitFehler } from "./requisiten";
import { besitzer } from "./requisiten";
import { auftritt, gangFehler, teilOrt } from "./auftritt";
import { haltungFehler, type HaltungPlan, type Ziel } from "../lib/spiel";
import { WESEN, kette, reagiere, reaktionFehler, wesenVon } from "../lib/reaktion";
import { BEWEGUNGEN, CAST, KOERPER, Plan, PlaceDef, PlaceWorld, Timing, dauerFehler, koerperpunkt, shotCam, einsatz, spielstand } from "./place";
import { LIBRARY } from "./index";

export type ClipOpts = {
  /** extra or replacing places for this clip only (e.g. extend(LIBRARY.labor, ...) with a gag) */
  places?: Record<string, PlaceDef & { extra?: (w: PlaceWorld) => void }>;
  /** fully custom sets for single places (old-style hand-built RoomWorld) */
  own?: Record<string, OwnSet>;
};

export const checkPlan = (plan: Plan, T: Timing, places: Record<string, PlaceDef>, own: Record<string, OwnSet> = {}) => {
  const errs: string[] = [];
  const word = (id: number, w: string, nth?: number) => { try { T.beat(id, w, nth); } catch (e) { errs.push(T.fassung === 2 ? `Shot ${id}: ${(e as Error).message}` : `Shot ${id}: Wort "${w}" kommt im Text nicht vor`); } };
  plan.shots.forEach((s, i) => {
    const id = i + 1;
    if (Object.hasOwn(own, s.place)) return;
    const p = places[s.place];
    if (!Object.hasOwn(places, s.place)) { errs.push(`Shot ${id}: Ort "${s.place}" gibt es nicht (da: ${Object.keys(places).join(", ")})`); return; }
    for (const c of s.cam ?? []) {
      const [main] = c.split("|"), [name, w] = main.split("@");
      if (!Object.hasOwn(p.angles, name)) errs.push(`Shot ${id}: Winkel "${name}" gibt es in ${p.key} nicht (da: ${Object.keys(p.angles).join(", ")})`);
      if (w) word(id, w);
    }
    for (const w of [...(s.punch ?? []), ...(s.kick ?? [])]) word(id, w);
    if (i === 0 && plan.figuren !== undefined && !["C", "D", "E"].includes(plan.figuren)) errs.push(`figuren „${plan.figuren}“ gibt es nicht ("C", "D", "E" oder weglassen)`);
    for (const c of s.cast ?? []) if (c.gewicht !== undefined && !ROLLEN.includes(c.gewicht)) errs.push(`Shot ${id}: "${c.who}" gewicht „${c.gewicht}“ gibt es nicht (${ROLLEN.join(", ")})`);
    for (const b of [plan.bewegung, ...(s.cast ?? []).map((c) => c.bewegung)]) if (b !== undefined && !BEWEGUNGEN.includes(b)) errs.push(`Shot ${id}: bewegung „${b}“ gibt es nicht (${BEWEGUNGEN.join(", ")})`);
    const spielt = (s.cast ?? []).filter((c) => c.haltung).map((c) => c.who), vorher = errs.length;
    for (const c of s.cast ?? []) {
      if (!Object.hasOwn(plan.people ?? {}, c.who) && !Object.hasOwn(CAST, c.who)) errs.push(`Shot ${id}: Person "${c.who}" fehlt (Stock: ${Object.keys(CAST).join(", ")}, oder unter "people" anlegen)`);
      if (Object.hasOwn(p.marks, c.at) && p.marks[c.at].sitz === undefined && [c.haltung, ...(c.on ?? []).map((x) => x.haltung)].some((h) => h?.sitz)) errs.push(`Shot ${id}: "${c.who}" soll sitzen, aber die Marke "${c.at}" ist kein Sitzplatz (da: ${Object.keys(p.marks).filter((m) => p.marks[m].sitz !== undefined).join(", ") || "keiner"})`);
      if (!Object.hasOwn(p.marks, c.at)) errs.push(`Shot ${id}: Marke "${c.at}" gibt es in ${p.key} nicht (da: ${Object.keys(p.marks).join(", ")})`);
      for (const ch of c.on ?? []) {
        word(id, ch.word, ch.nth);
        if (ch.walk && !Object.hasOwn(p.marks, ch.walk)) errs.push(`Shot ${id}: Marke "${ch.walk}" gibt es in ${p.key} nicht`);
        const d = dauerFehler(ch.dauer); if (d) errs.push(`Shot ${id}: "${c.who}" ${d}`);
        if (ch.haltung && ch.kurve !== undefined && !Object.hasOwn(KURVEN, ch.kurve)) errs.push(`Shot ${id}: "${c.who}" Kurve "${ch.kurve}" gibt es nicht (${Object.keys(KURVEN).join(", ")})`);
        if (ch.fuehrt !== undefined && !["blick", "kraft"].includes(ch.fuehrt)) errs.push(`Shot ${id}: "${c.who}" fuehrt „${ch.fuehrt}“ gibt es nicht (blick, kraft)`);
        if (ch.hol !== undefined && !(ch.hol >= 0 && ch.hol <= 1)) errs.push(`Shot ${id}: "${c.who}" hol ${JSON.stringify(ch.hol)} liegt nicht zwischen 0 und 1`);
        if ((ch.fuehrt ?? ch.hol ?? ch.still) !== undefined && (c.bewegung ?? plan.bewegung) !== "natuerlich") errs.push(`Shot ${id}: "${c.who}" fuehrt, hol und still brauchen "bewegung": "natuerlich"`);
        if (ch.haltung && !c.haltung) errs.push(`Shot ${id}: "${c.who}" wechselt die haltung, beginnt aber ohne`);
      }
      for (const h of [c.haltung, ...(c.on ?? []).map((x) => x.haltung)]) if (h) {
        if (plan.fassung !== 2 || plan.look === undefined) errs.push(`Shot ${id}: haltung braucht "fassung": 2 und einen "look"`);
        errs.push(...haltungFehler(h, s.requisiten, spielt, Object.keys(p.punkte ?? {})).map((e) => `Shot ${id}: "${c.who}" ${e}`));
      }
    }
    for (const l of s.lesen ?? []) { if (!s.weiter && !(s.requisiten ?? []).some((r) => (r.name ?? r.was) === l.was)) errs.push(`Shot ${id}: lesen „${l.was}“ steht nicht in dieser Einstellung`); for (const k of Object.keys(l)) if (!["was", "ab", "dauer", "woerter", "hoehe", "wichtig"].includes(k)) errs.push(`Shot ${id}: lesen: „${k}“ gibt es nicht`); }
    for (const r of s.reaktionen ?? []) { errs.push(...reaktionFehler(r, spielt).map((e) => `Shot ${id}: ${e}`)); if (r.ab) word(id, r.ab, r.nr); }
    for (const c of s.cast ?? []) { const w = ((plan.people?.[c.who] ?? CAST[c.who]) as Anzug | undefined)?.wesen; if (typeof w === "string" && !Object.hasOwn(WESEN, w)) errs.push(`Shot ${id}: wesen „${w}“ gibt es nicht (${Object.keys(WESEN).join(", ")})`); }
    if (s.requisiten?.length && (plan.fassung !== 2 || plan.look === undefined)) errs.push(`Shot ${id}: requisiten brauchen "fassung": 2 und einen "look"`);
    for (const r of s.requisiten ?? []) {
      const n = r.name ?? r.was; if (!Object.hasOwn(REQUISITEN, r.was)) { errs.push(`Shot ${id}: Requisit "${r.was}" gibt es nicht (da: ${Object.keys(REQUISITEN).join(", ")})`); continue; }
      errs.push(...requisitFehler(r, spielt, (w) => einsatz(T, id, w)).map((e) => `Shot ${id}: Requisit "${n}": ${e}`));
      if (s.requisiten!.filter((x) => (x.name ?? x.was) === n).length > 1 && s.requisiten!.find((x) => (x.name ?? x.was) === n) === r) errs.push(`Shot ${id}: Requisit "${n}" gibt es mehrfach, gib jedem einen eigenen "name"`);
      if (spielt.includes(n)) errs.push(`Shot ${id}: Requisit "${n}" heißt wie eine Figur`);
      for (const w of [r.ab, r.bis]) if (w) word(id, w);
    }
    for (const [n, w] of Object.entries(s.fx ?? {})) {
      if (!Object.hasOwn(p.effects ?? {}, n)) errs.push(`Shot ${id}: Effekt "${n}" gibt es in ${p.key} nicht (da: ${Object.keys(p.effects ?? {}).join(", ") || "keine"})`);
      if (w) word(id, w);
    }
    // Gänge erst rechnen, wenn Marken, Zeiten und Dinge stimmen
    if (errs.length === vorher) for (const c of s.cast ?? []) if (c.haltung) errs.push(...gangFehler({ def: p, T, plans: plan.shots }, id, c).map((e) => `Shot ${id}: "${c.who}" ${e}`));
    if (s.crowd && !p.crowd) errs.push(`Shot ${id}: ${p.key} hat keinen Bereich für "crowd"`);
  });
  return errs;
};

/** Punkt mit Namen in Einstellung id: "wer.kopf" (auch brust, hand_l, hand_r, fuss) oder ein Name aus `punkte` im Plan */
export const punktIn = (plan: Plan, T: Regie, id: number, def?: PlaceDef) => (name: string, f: number) => {
  if (!name.includes(".")) return T.ortVon(name, f);
  const [wer, teil] = name.split("."), q = T.QUELLE[id - 1], cast = plan.shots[q - 1].cast ?? [], c = cast.find((x) => x.who === wer);
  if (!def || !c) throw new Error(`Punkt „${name}“: ${wer} steht nicht in Einstellung ${q}${cast.length ? ` (da: ${cast.map((x) => x.who).join(", ")})` : ""}`);
  if (!(KOERPER as readonly string[]).includes(teil)) throw new Error(`Punkt „${name}“: ${teil} gibt es nicht (${KOERPER.join(", ")})`);
  return koerperpunkt({ def, T, people: plan.people ?? {}, plans: plan.shots } as never, q, f, c, teil).pos;
};

/** Kameras aller Einstellungen eines Ortes aus dem Regieplan. Auch für von Hand gebaute Orte (RoomWorld):
 *  `const K = planKameras(plan, T, "hof")`, dann `super(K.cam, PSHOTS)` und `dof: K.dof` in sets.ts. */
export const planKameras = (plan: Plan, T: Regie, place: string, def?: PlaceDef, punkt?: (name: string, f: number) => [number, number, number]) => {
  const F: Record<number, Fahrt> = {}, errs: string[] = [];
  plan.shots.forEach((s, i) => {
    if (s.place !== place) return;
    const id = i + 1, wo = `Einstellung ${id}, Kamera`, namen = Object.keys(def?.angles ?? {});
    if (!s.kamera?.length) {
      if (!def) { errs.push(`${wo}: fehlt`); return; }
      T.hinweise.push(`${wo}: nicht geplant, steht still im ersten Winkel „${namen[0]}“. Das ist fast immer die Übersicht gerade von vorn. Wer erlebt diesen Moment, und von wo?`);
    }
    try {
      F[id] = fahrt(s.kamera?.length ? s.kamera : [{ von: namen[0] as Bild }], {
        a: T.A(id), b: T.B(id), zeit: T.frame,
        winkel: def && ((n) => { const a = def.angles[n]; if (!a) throw new Error(`${wo}: Winkel „${n}“ gibt es in ${def.key} nicht (da: ${namen.join(", ")})`); return a; }),
        punkt: punkt ?? punktIn(plan, T, id, def), scharf: def && plan.look !== undefined ? s.motive?.[0] : undefined, // nur Clips mit Look, wie alle Bildkorrekturen aus 10a
      }, wo, (h) => { if (!s.bewusst?.includes("bewegung")) T.hinweise.push(h); });
    } catch (e) { errs.push((e as Error).message); }
  });
  if (errs.length) throw new Error("shots.json, Kamera:\n" + errs.join("\n"));
  return { ...kameras(F, T.SHOTS), F };
};

/** `reaktionen` in gewöhnliche Wechsel übersetzen. Mehrfach aufrufbar: Alte Ergebnisse (`aus`) fallen vorher weg */
export const spieleReaktionen = (plan: Plan, T: Timing, places: Record<string, PlaceDef>) => {
  const mal = new Map<string, number>(), hin = (t: string) => { const l = (T as Partial<Regie>).hinweise; if (l && !l.includes(t)) l.push(t); };
  plan.shots.forEach((s, i) => {
    const id = i + 1, def = places[s.place]; if (!s.reaktionen?.length || !def || s.weiter) return;
    for (const c of s.cast ?? []) if (c.on) c.on = c.on.filter((x) => x.aus === undefined);
    const w = { def, T, plans: plan.shots, people: plan.people ?? {} } as never, liste = s.reaktionen.flatMap(kette).map((r) => ({ r, at: einsatz(T, id, r.ab, r.nr) + r.nach })).sort((a, b) => a.at - b.at);
    liste.forEach(({ r, at }, k) => {
      const c = s.cast!.find((x) => x.who === r.wer)!, key = `${r.wer}|${r.reaktion}`, n = mal.get(key) ?? 0; mal.set(key, n + 1);
      const gleich = liste.find((x, j) => j < k && x.r.reaktion === r.reaktion && x.r.wer !== r.wer && at - x.at < 45); if (gleich) hin(`Einstellung ${id}: ${gleich.r.wer} und ${r.wer} spielen beide „${r.reaktion}“. Zwei Menschen reagieren selten gleich`);
      const S = auftritt(w, id, at), K = S.koerper.find((x) => x.wer === r.wer)!, h: HaltungPlan = Object.assign({}, ...spielstand(w, id, at, c).map((x) => x.neu)), auge = teilOrt(K, "kopf");
      const hand = (q: "links" | "rechts") => (h[q]?.an !== undefined ? "fest" : (s.requisiten ?? []).some((x) => x.hand === `${r.wer}.${q}` || besitzer(x, at, (o) => einsatz(T, id, o)) === `${r.wer}.${q}`) ? "haelt" : "frei") as "fest" | "haelt" | "frei";
      const winkel = (z: Ziel) => { const X = S.ort(z), d = X.map((v, j) => v - auge[j]), x = d[0] * K.A.r[0] + d[2] * K.A.r[2], t = d[0] * K.A.n[0] + d[2] * K.A.n[2]; return { dreh: (Math.atan2(x, t) * 180) / Math.PI, nick: (Math.atan2(-d[1], Math.hypot(x, t)) * 180) / Math.PI }; };
      const neu = reagiere(r, { ...(plan.figuren && { neu: true }), haltung: h, sitzt: (h.sitz ?? 0) > 0.35, hand: { links: hand("links"), rechts: hand("rechts") }, winkel }, wesenVon(((plan.people?.[r.wer] ?? CAST[r.wer]) as Anzug | undefined)?.wesen), n, `${r.wer}${id}`);
      (c.on ??= []).push(...neu.map((x) => ({ word: r.ab, ...(r.nr !== undefined && { nth: r.nr }), ...x, plus: r.nach + x.plus, aus: r.reaktion })));
    });
  });
};

export const librarySets = (plan: Plan, T: Timing, PSHOTS: ShotRow[], opts: ClipOpts = {}) => {
  const places: Record<string, PlaceDef & { extra?: (w: PlaceWorld) => void }> = { ...LIBRARY, ...(opts.places ?? {}) };
  const own = opts.own ?? {};
  const errs = checkPlan(plan, T, places, own);
  if (errs.length) throw new Error("shots.json passt nicht zur Set-Bibliothek:\n" + errs.join("\n"));

  if (plan.figuren) plan.people = Object.fromEntries([...new Set([...Object.keys(plan.people ?? {}), ...plan.shots.flatMap((s) => (s.cast ?? []).filter((c) => c.haltung).map((c) => c.who))])].map((n) => [n, (plan.figuren === "D" || plan.figuren === "E" ? (plan.figuren === "D" ? alsD : alsE)((plan.people?.[n] ?? CAST[n]) as Anzug) : { ...(plan.people?.[n] ?? CAST[n]), stil: plan.figuren }) as never]));
  if (plan.bewegung) for (const s of plan.shots) for (const c of s.cast ?? []) if (c.haltung) c.bewegung ??= plan.bewegung;
  if (plan.raumfest) for (const s of plan.shots) for (const c of s.cast ?? []) if (c.haltung) c.raumfest ??= true;
  spieleReaktionen(plan, T, places);
  const people = plan.people ?? {};
  const make: Record<string, OwnSet> = { ...own };
  for (const key of new Set(plan.shots.map((s) => s.place))) {
    if (make[key]) continue;
    const def = places[key];
    if (T.fassung === 2) {
      const K = planKameras(plan, T as unknown as Regie, key, def);
      make[key] = { key, make: (_k: Kit) => new PlaceWorld(def, K.cam, PSHOTS, plan.shots, T, people, def.extra, plan.look !== undefined), dof: K.dof };
      continue;
    }
    const CAMS: Record<number, ShotCam> = {};
    let prev: string | undefined;
    plan.shots.forEach((s, i) => {
      if (s.place !== key) { prev = undefined; return; }
      CAMS[i + 1] = shotCam(def, i + 1, s, T, prev);
      prev = (s.cam?.[s.cam.length - 1] ?? "").split("|")[0].split("@")[0] || undefined;
    });
    const cam = camOf(CAMS, PSHOTS);
    make[key] = { key, make: (_k: Kit) => new PlaceWorld(def, cam, PSHOTS, plan.shots, T, people, def.extra), dof: dofOf(CAMS) };
  }
  const SETS: Record<number, OwnSet> = Object.fromEntries(PSHOTS.map((s, i) => [s.id, make[plan.shots[i].place]]));
  /** old plans: every change of place crossfades. A Regieplan names its crossfades itself (T.BLENDEN), the default is a cut. */
  const XF = new Set(T.fassung === 2 ? [] : PSHOTS.filter((s, i) => i > 0 && plan.shots[i].place !== plan.shots[i - 1].place).map((s) => s.id));
  /** Look und Licht für CodeShort (`look={LOOK}`), undefined ohne "look" im Plan */
  const LOOK = T.fassung === 2 ? lichtplan(plan, T as unknown as Regie) : undefined;
  if (LOOK) for (const key of new Set(plan.shots.map((s) => s.place))) {
    const sun = own[key] ? undefined : places[key].sun;
    if (sun && Math.abs(sun[0]) > 105 && plan.shots.some((s, i) => s.place === key && T.QUELLE![i] === i + 1 && !s.licht?.sonne)) (T as unknown as Regie).hinweise.push(`Ort ${key}: Die Bibliothek nennt ${sun[0]}° für die Sonne, gerechnet wird wie bisher mit 105°. Anders: licht.sonne in der Einstellung`);
  }
  return { SETS, XF, LOOK };
};

/** a library place with something added for one clip: more geometry, a gag in tick, extra angles or marks */
export const extend = (def: PlaceDef, more: Partial<Omit<PlaceDef, "key" | "build">> & { extra?: (w: PlaceWorld) => void }) => ({
  ...def, ...more,
  angles: { ...def.angles, ...(more.angles ?? {}) }, marks: { ...def.marks, ...(more.marks ?? {}) },
  tick: (w: PlaceWorld, id: number, f: number) => { def.tick?.(w, id, f); more.tick?.(w, id, f); },
});
