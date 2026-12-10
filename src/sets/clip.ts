// Turns a clip's shots.json into sets: one PlaceWorld per library place, cameras from the angle names, cast from the
// plan. Checks the plan first and stops with one clear list of every unknown place, angle, mark, person or word.
import { Kit } from "../videos/pigeon/build";
import { OwnSet } from "../lib/CodeShort";
import { ShotCam, ShotRow, camOf, dofOf } from "../lib/room";
import { CAST, Plan, PlaceDef, PlaceWorld, Timing, shotCam } from "./place";
import { LIBRARY } from "./index";

export type ClipOpts = {
  /** extra or replacing places for this clip only (e.g. extend(LIBRARY.labor, ...) with a gag) */
  places?: Record<string, PlaceDef & { extra?: (w: PlaceWorld) => void }>;
  /** fully custom sets for single places (old-style hand-built RoomWorld) */
  own?: Record<string, OwnSet>;
};

export const checkPlan = (plan: Plan, T: Timing, places: Record<string, PlaceDef>, own: Record<string, OwnSet> = {}) => {
  const errs: string[] = [];
  const word = (id: number, w: string, nth = 0) => { try { T.beat(id, w, nth); } catch { errs.push(`Shot ${id}: Wort "${w}" kommt im Text nicht vor`); } };
  plan.shots.forEach((s, i) => {
    const id = i + 1;
    if (own[s.place]) return;
    const p = places[s.place];
    if (!p) { errs.push(`Shot ${id}: Ort "${s.place}" gibt es nicht (da: ${Object.keys(places).join(", ")})`); return; }
    for (const c of s.cam ?? []) {
      const [main] = c.split("|"), [name, w] = main.split("@");
      if (!p.angles[name]) errs.push(`Shot ${id}: Winkel "${name}" gibt es in ${p.key} nicht (da: ${Object.keys(p.angles).join(", ")})`);
      if (w) word(id, w);
    }
    for (const w of [...(s.punch ?? []), ...(s.kick ?? [])]) word(id, w);
    for (const c of s.cast ?? []) {
      if (!plan.people?.[c.who] && !CAST[c.who]) errs.push(`Shot ${id}: Person "${c.who}" fehlt (Stock: ${Object.keys(CAST).join(", ")}, oder unter "people" anlegen)`);
      if (!p.marks[c.at]) errs.push(`Shot ${id}: Marke "${c.at}" gibt es in ${p.key} nicht (da: ${Object.keys(p.marks).join(", ")})`);
      for (const ch of c.on ?? []) {
        word(id, ch.word, ch.nth ?? 0);
        if (ch.walk && !p.marks[ch.walk]) errs.push(`Shot ${id}: Marke "${ch.walk}" gibt es in ${p.key} nicht`);
      }
    }
    for (const [n, w] of Object.entries(s.fx ?? {})) {
      if (!p.effects?.[n]) errs.push(`Shot ${id}: Effekt "${n}" gibt es in ${p.key} nicht (da: ${Object.keys(p.effects ?? {}).join(", ") || "keine"})`);
      if (w) word(id, w);
    }
    if (s.crowd && !p.crowd) errs.push(`Shot ${id}: ${p.key} hat keinen Bereich für "crowd"`);
  });
  return errs;
};

export const librarySets = (plan: Plan, T: Timing, PSHOTS: ShotRow[], opts: ClipOpts = {}) => {
  const places: Record<string, PlaceDef & { extra?: (w: PlaceWorld) => void }> = { ...LIBRARY, ...(opts.places ?? {}) };
  const own = opts.own ?? {};
  const errs = checkPlan(plan, T, places, own);
  if (errs.length) throw new Error("shots.json passt nicht zur Set-Bibliothek:\n" + errs.join("\n"));

  const people = plan.people ?? {};
  const make: Record<string, OwnSet> = { ...own };
  for (const key of new Set(plan.shots.map((s) => s.place))) {
    if (make[key]) continue;
    const def = places[key], CAMS: Record<number, ShotCam> = {};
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
  /** shots that crossfade in: every change of place */
  const XF = new Set(PSHOTS.filter((s, i) => i > 0 && plan.shots[i].place !== plan.shots[i - 1].place).map((s) => s.id));
  return { SETS, XF };
};

/** a library place with something added for one clip: more geometry, a gag in tick, extra angles or marks */
export const extend = (def: PlaceDef, more: Partial<Omit<PlaceDef, "key" | "build">> & { extra?: (w: PlaceWorld) => void }) => ({
  ...def, ...more,
  angles: { ...def.angles, ...(more.angles ?? {}) }, marks: { ...def.marks, ...(more.marks ?? {}) },
  tick: (w: PlaceWorld, id: number, f: number) => { def.tick?.(w, id, f); more.tick?.(w, id, f); },
});
