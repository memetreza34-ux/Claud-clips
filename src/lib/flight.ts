// One continuous camera flight (Ricks Clips grammar): every stop is reached by a fast eased move, then the camera keeps
// drifting slowly to `to` until the next stop starts. It never holds still and never cuts inside a place. A stop may
// aim at a moving thing (functions of the frame), so the camera can fall along with it. Kicks shake on impacts.
import type { Cam, V3 } from "./room";

type P = V3 | ((f: number) => V3);
export type Stop = { f: number; dur: number; pos: P; look: P; fov: number; roll?: number; toPos?: P; toLook?: P; toFov?: number; focus?: P; blur?: number };
const at = (p: P, f: number): V3 => (typeof p === "function" ? p(f) : p);
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** quick start, long soft landing */
const land = (x: number) => { const u = Math.max(0, Math.min(1, x)) ** 0.72; return u * u * u * (u * (6 * u - 15) + 10); };
const KICK = [1, -0.85, 0.7, -0.5, 0.32, -0.18, 0.08];

/** cuts (whale grammar, 2026-12-21): at each cut frame the camera jumps to its next framing instead of flying there.
 *  A free stop within 14 frames of a cut is moved onto it, otherwise the next stop is pulled forward to the cut. Every stop
 *  serves one cut only (Q-33). A cut that has no framing of its own to jump to, or that lies within 14 frames of the first stop or 4 of the end, is listed in `verworfen`; with
 *  `streng` it stops the clip instead. Cuts before the first stop or from `end` on belong to other places.
 *  New clips plan their cameras in shots.json (src/lib/kamera.ts); this flight is for hand-built places. */
export const flight = (stops0: Stop[], end: number, kicks: { f: number; k: number }[] = [], cuts: number[] = [], streng = false) => {
  const stops = stops0.map((s) => ({ ...s })).sort((a, b) => a.f - b.f), belegt = new Set<Stop>(), gezeigt = new Set<Stop>(), verworfen: number[] = [];
  const start = stops0[0].f; // as written: a stop with an earlier frame further down does not move the start of the place
  for (const c of [...new Set(cuts)].sort((a, b) => a - b)) {
    if (c <= start || c >= end) continue;
    if (c <= start + 14 || c >= end - 4) { verworfen.push(c); continue; } // the place itself starts or ends here
    const frei = stops.find((s, i) => i > 0 && !belegt.has(s) && Math.abs(s.f - c) <= 14);
    if (frei && gezeigt.has(frei)) verworfen.push(c); // nothing new to jump to: at best the same framing starts again
    if (frei) { frei.f = c; frei.dur = 0; belegt.add(frei); stops.sort((a, b) => a.f - b.f); continue; }
    const n = stops.findIndex((s) => s.f > c);
    if (n < 1 || belegt.has(stops[n]) || gezeigt.has(stops[n])) verworfen.push(c);
    if (n < 1) continue;
    const neu = { ...stops[n], f: c, dur: 0 };
    belegt.add(neu); gezeigt.add(stops[n]);
    stops.push(neu); stops.sort((a, b) => a.f - b.f);
  }
  if (streng && verworfen.length) throw new Error(`flight: Schnitt auf Bild ${verworfen.join(", ")} nicht möglich (zu nah am ersten Halt oder am Ende, oder es fehlt ein eigener Halt dafür)`);
  type S = { pos: V3; look: V3; fov: number; roll: number; focus: V3; blur: number };
  const own = (i: number, f: number): S => {
    const s = stops[i], n = stops[i + 1]?.f ?? end, u = Math.max(0, Math.min(1.15, (f - s.f) / Math.max(1, n - s.f)));
    const pos = s.toPos ? mix(at(s.pos, f), at(s.toPos, f), u) : at(s.pos, f), look = s.toLook ? mix(at(s.look, f), at(s.toLook, f), u) : at(s.look, f);
    return { pos, look, fov: s.fov + ((s.toFov ?? s.fov) - s.fov) * u, roll: s.roll ?? 0, focus: s.focus ? at(s.focus, f) : look, blur: s.blur ?? 3 };
  };
  const state = (i: number, f: number): S => {
    const b = own(i, f);
    if (!i || f >= stops[i].f + stops[i].dur) return b;
    const a = state(i - 1, f), k = land((f - stops[i].f) / stops[i].dur), l = (x: number, y: number) => x + (y - x) * k;
    return { pos: mix(a.pos, b.pos, k), look: mix(a.look, b.look, k), fov: l(a.fov, b.fov), roll: l(a.roll, b.roll), focus: mix(a.focus, b.focus, k), blur: l(a.blur, b.blur) };
  };
  const which = (f: number) => { let i = 0; while (i + 1 < stops.length && f >= stops[i + 1].f) i++; return i; };
  const cam = (f: number): Cam => {
    const s = state(which(f), f), d = Math.hypot(s.pos[0] - s.look[0], s.pos[1] - s.look[1], s.pos[2] - s.look[2]);
    let roll = (s.roll * Math.PI) / 180;
    const pos: V3 = [...s.pos], look: V3 = [...s.look];
    // a breath of hand-held life
    pos[0] += 0.006 * d * Math.sin(f / 23); pos[1] += 0.005 * d * Math.sin(f / 31 + 1);
    for (const q of kicks) { const n = f - q.f; if (n >= 0 && n < KICK.length) { const a = KICK[n] * q.k; roll += 0.008 * a; pos[1] += 0.008 * d * a; look[1] += 0.008 * d * a; } }
    return { pos, look, fov: s.fov, roll };
  };
  const dof = (f: number) => { const s = state(which(f), f); return { cInf: s.blur, focus: () => s.focus }; };
  return { cam, dof, verworfen };
};
