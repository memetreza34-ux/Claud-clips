// Set framework for code-built shorts and long videos (shared library). A set subclasses RoomWorld, builds its place
// in the constructor, returns who stands where per frame from stage(), and gets the clip's shot table (ShotRow[]) so
// cameras, arrival pushes and the per-shot sun follow that clip's timing. Lights: day, warm, golden, night.
// Shared base for the pigeon short's interior sets (lab, office, ...): glide cameras with hold creep, punch pushes and
// impact kicks; a camera-relative sun frozen per shot; the two-tone light uniforms; lit character cards and effect cards
// from the template's pool. Each set subclasses RoomWorld, builds its room in the constructor and returns who stands
// where per frame from stage().
import * as THREE from "three";
import { Figurkarte, kartenHoehe, lagenVon } from "./spiel";
import type { AtmosLook } from "./atmos";
import type { Lampe } from "./kontakt";
import type { LichtPlan, Zustand } from "./look";
import { Batch, quad, boxGeo, V } from "../videos/pigeon/build";
import { Pen, fxContact } from "../videos/pigeon/toon";
import { LIGHTS, LOOK, LightPreset, type WorldLook } from "../videos/pigeon/lights";
import { cloudHD, ctex } from "../videos/pigeon/paint";

export const LOOK_NIGHT = {
  sky: { c: ["#1d2c5e", "#162450", "#111c42", "#0c1535", "#080e28"], e: [0, 4, 12, 24, 45] },
  water: { near: "#0c2548", mid: "#133a6e", far: "#1a4a82", crest: "#4da2c8", trough: "#081832", glint: "#dce8ff", shade: [0.32, 0.36, 0.62] as [number, number, number] },
  cloud: { lit: "#4c5c94", mid: "#354173", shade: "#222952" },
  bounce: [0.01, 0.015, 0.05] as [number, number, number],
  sat: 1.05,
};

const WARM_LOOK = { ...LOOK.day, bounce: [0.02, 0.01, 0.0] as [number, number, number], sat: 1.08 };
const lookOf = (l: ShotRow["light"]) => (l === "golden" ? LOOK.golden : l === "night" ? LOOK_NIGHT : l === "warm" ? WARM_LOOK : LOOK.day);

/** warm interior evening instead of the bridge's backlit sunset (which turned rooms violet and dark): lamp-warm key,
 *  soft lilac shade, no deep crush */
const EVENING: LightPreset = { ...LIGHTS.golden, el: 28, lit: [1.6, 1.16, 0.8], shade: [0.27, 0.25, 0.43], lift: [0.05, 0.05, 0.1],
  charTint: [1.0, 0.9, 0.8], charShade: 0.88, sideTint: [0.92, 0.88, 0.94], sunCol: "#ffd9a8", sunI: 2.6, sky: "#f3d9c0", hemiI: 0.6, fog: "#e9c9a8", actorShadow: false };
/** night for the explanation (tutorial: "a deep night blue right as the explanation begins"): warm lamp key on deep blue
 *  shade, characters cooled toward the room's blue */
const NIGHT: LightPreset = { ...LIGHTS.day, el: 35, lit: [1.3, 1.06, 0.82], shade: [0.15, 0.19, 0.44], lift: [0.03, 0.05, 0.13],
  charTint: [0.8, 0.84, 1.05], charShade: 0.82, sideTint: [0.74, 0.8, 1.0], sunCol: "#ffd6a0", sunI: 2.3, sky: "#3a4f8a",
  ground: "#2a2440", hemiI: 0.35, fog: "#1e2a55", actorShadow: false };
/** warm low afternoon key from the right, blue-violet shade (shot-judge round 1: "no warm key against violet shade") */
const WARM: LightPreset = { ...LIGHTS.day, az: 70, el: 24, lit: [1.7, 1.32, 0.96], shade: [0.21, 0.2, 0.42], lift: [0.04, 0.04, 0.12],
  charTint: [1.0, 0.93, 0.85], charShade: 0.86, sideTint: [0.9, 0.86, 0.98], sunCol: "#ffc27a", sunI: 2.6, sky: "#9fc4ff", ground: "#6c5fa8", hemiI: 0.55 };
const lightOf = (l: "day" | "golden" | "night" | "warm") => (l === "golden" ? EVENING : l === "night" ? NIGHT : l === "warm" ? WARM : LIGHTS.day);
/** interiors (no sky dome): the reference's rooms are dark and rich, lit by lamps you can see. Deeper shade, a warm but
 *  lower key so the lamp pools read, characters a touch darker (look probe 2026-12-09). Exteriors keep the presets above. */
export const INSIDE: Record<ShotRow["light"], LightPreset> = {
  day: { ...WARM, az: 60, el: 30, lit: [1.3, 1.12, 0.9], shade: [0.13, 0.13, 0.25], lift: [0.02, 0.02, 0.06], charTint: [1.0, 0.93, 0.84], charShade: 0.8 },
  warm: { ...WARM, el: 30, lit: [0.82, 0.6, 0.38], shade: [0.1, 0.075, 0.13], lift: [0.01, 0.01, 0.04], charTint: [1.0, 0.89, 0.76], charShade: 0.78 },
  golden: { ...EVENING, lit: [1.35, 0.92, 0.58], shade: [0.11, 0.09, 0.22], lift: [0.02, 0.02, 0.07], charTint: [1.0, 0.85, 0.7], charShade: 0.78 },
  night: { ...NIGHT, lit: [1.0, 0.82, 0.62], shade: [0.07, 0.09, 0.24], lift: [0.01, 0.02, 0.07], charShade: 0.76 },
};
/** practical lamps in rooms: stronger, so their pools carry the light */
export const LAMP_INSIDE = 1.3;
export const isNight = (SH: ShotRow[], id: number) => SH[id - 1].light === "night";
import { TONE as TONE_ALLE, CHAR as CHAR_ALLE, untone, type LichtSatz } from "../videos/pigeon/shade";
import { CARD_K } from "../videos/pigeon/cardshade";
import { NOINK } from "../videos/pigeon/ink";
import { Pool, Actor, Fx, Place, FxPlace } from "../videos/pigeon/cast";
export type ShotRow = { id: number; a: number; b: number; light: "day" | "golden" | "night" | "warm" };
import { drawPigeon, PigeonOpts } from "../videos/pigeon/pcast";
import { FrontOpts, SideOpts, Outfit, bodyFront, bodySide } from "../videos/pigeon/toon";

export type V3 = [number, number, number];
/** Nahgrenze der Kamera. Tiefenunschärfe übernimmt sie nur beim Aufbau der Zeichenfläche, CodeShort muss denselben Wert setzen */
export const KAMERA_NAH = 0.12;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
/** easing from the cartoon-short-kit (motion.js): overshoot-and-settle, wind-up-then-go, fast start, damped spring */
export const ease = {
  back: (t: number, s = 1.7) => { const x = clamp01(t) - 1; return x * x * ((s + 1) * x + s) + 1; },
  anticip: (t: number, s = 0.12): number => { const x = clamp01(t); return x < 0.25 ? -s * Math.sin((x / 0.25) * Math.PI) : ease.back((x - 0.25) / 0.75); },
  out: (t: number) => 1 - (1 - clamp01(t)) ** 3,
  spring: (t: number, freq = 3, damp = 5) => { const x = Math.max(0, t); return 1 - Math.exp(-damp * x) * Math.cos(freq * 2 * Math.PI * x); },
};
/** centripetal-ish Catmull-Rom through points, u in [0, 1] over the whole path */
const spline = (pts: V3[], u: number): V3 => {
  const n = pts.length - 1, x = clamp01(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)) as V3;
};
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const rad = (d: number) => (d * Math.PI) / 180;
/** reactions land 2 frames before their word */
export const LEAD = 2;
export const q = (v: number) => Math.round(v * 40) / 40;
/** 4-frame natural blink (motion.md 5.3: half / shut / shut / half), irregular 0.5-2.3s gaps, plus blink on expression swaps */
const BLINK_LID: (0.5 | 1)[] = [0.5, 1, 1, 0.5];
export const blinkAt = (f: number, seed: number, swaps: number[] = []): 0 | 0.5 | 1 => {
  for (const fs of swaps) {
    const k = f - (fs - LEAD) + 1;
    if (k >= 0 && k < 4) return BLINK_LID[k];
  }
  const h = (n: number) => {
    const v = Math.sin(seed * 91.7 + n * 173.3) * 43758.5453;
    return v - Math.floor(v);
  };
  let cur = -Math.round(45 * h(0));
  for (let n = 1; cur <= f + 4 && n < 220; n++) {
    const k = f - cur;
    if (k >= 0 && k < 4) return BLINK_LID[k];
    cur += 16 + Math.round(52 * h(n));
  }
  return 0;
};
/** one peck: down at frame `at`, up again 8 frames later */
export const peckAt = (f: number, at: number) => { const d = f - (at - 4); return d < 0 || d > 12 ? 0 : d < 4 ? d / 4 : 1 - (d - 4) / 8; };

// ---------------- cameras ----------------
export type Key = { f: number; dur?: number; cut?: boolean; whip?: boolean; pos: V3; look: V3; fov: number; roll?: number; path?: V3[]; focus?: V3 };
/** keys glide in over `dur` frames from the previous key (or snap cleanly on `cut: true`); `whip: true` adds directional blur;
 *  creep = fov shrink per frame; punch pushes 0.4%/f; kicks smoothly impulse roll; cInf = lens blur per key */
export type ShotCam = { keys: Key[]; creep: number; punch?: number[]; kicks?: number[]; cInf: number[]; drift?: V3; noArrive?: boolean; direct?: boolean };
/** Regie (Ricks Clips comparison 2026-11-28: our shots were all frontal, eye-level stage views). Unless a shot sets
 *  `direct: false`, its keys are turned around their look point: a yaw (deg, + = camera to the right), a pitch
 *  (deg, + = higher, looking down; - = low angle, looking up) and pulled closer. Consecutive shots never share an angle. */
const DIRECT_YAW = [-24, 19, -13, 27, -19, 14, 23, -27];
const DIRECT_PITCH = [-7, 9, -3, 12, -8, 5, -5, 10];
const DIRECT_NEAR = 0.93;
const direct = (id: number, pos: V3, look: V3) => {
  const n = id - 1, yaw = rad(DIRECT_YAW[n % DIRECT_YAW.length]), pitch = rad(DIRECT_PITCH[n % DIRECT_PITCH.length]);
  const dx = pos[0] - look[0], dy = pos[1] - look[1], dz = pos[2] - look[2];
  const d = Math.hypot(dx, dy, dz) || 1, h = Math.hypot(dx, dz) || 1e-6;
  const az = Math.atan2(dx, dz) + yaw;
  const el = Math.max(rad(-14), Math.min(rad(34), Math.atan2(dy, h) + pitch)), r = d * DIRECT_NEAR;
  const y = Math.max(0.32, look[1] + r * Math.sin(el));
  return [look[0] + r * Math.cos(el) * Math.sin(az), y, look[2] + r * Math.cos(el) * Math.cos(az)] as V3;
};
/** reaction zoom on a punch word: fov narrows by PUNCH_K, glided in over PUNCH_IN frames (reference: ~0.6 %/f for ~20-35 f,
 *  not a snap), and stays until the shot ends */
const PUNCH_K = 0.14, PUNCH_IN = 20, PUNCH_MIN = 0.7;
/** impact kick (motion.md: 6-7 frame shake that flips sign every frame, ~3 px at 720p, roll about ±0.23°) */
const KICK = [1, -0.85, 0.7, -0.5, 0.32, -0.18, 0.08], KICK_ROLL = 0.35, KICK_SHIFT = 0.006;
/** gentle default push-in dolly (metres in camera space: right, up, forward) */
const DRIFT: V3 = [0.05, 0.02, 0.3]; // 2026-12-13: stronger, the reference camera keeps pushing in (0.14 %/f) and is almost never still
export type Cam = { pos: V3; look: V3; fov: number; roll: number; whip?: boolean };
const keyAt = (ks: Key[], f: number) => {
  let i = 0; while (i + 1 < ks.length && f >= ks[i + 1].f) i++;
  const k = ks[i], u = k.cut ? 1 : i && k.dur ? glide((f - k.f) / k.dur) : 1;
  return { i, k, p: ks[Math.max(0, i - 1)], u };
};
export const camOf = (CAMS: Record<number, ShotCam>, PSHOTS: ShotRow[]) => (id: number, f: number): Cam => {
  const S = CAMS[id], { k, p, u } = keyAt(S.keys, f);
  let pos = k.path && u < 1 ? spline([p.pos, ...k.path, k.pos], u) : lerp3(p.pos, k.pos, u);
  const look = lerp3(p.look, k.look, u);
  if (S.direct !== false) pos = direct(id, pos, look);
  const sh = PSHOTS[id - 1], t = clamp01((f - sh.a) / Math.max(1, sh.b - sh.a)) - 0.5, [dx, dy, dz] = S.drift ?? DRIFT;
  const fx = look[0] - pos[0], fz = look[2] - pos[2], fl = Math.hypot(fx, fz) || 1, rx = -fz / fl, rz = fx / fl;
  const dist = Math.hypot(fx, look[1] - pos[1], fz), dk = Math.min(1, (0.09 * dist) / Math.max(1e-3, Math.hypot(dx, dz)));
  const mv: V3 = [rx * dx * dk * t + (fx / fl) * dz * dk * (t + 0.5), dy * dk * t, rz * dx * dk * t + (fz / fl) * dz * dk * (t + 0.5)];
  for (let j = 0; j < 3; j++) { pos[j] += mv[j]; look[j] += 0.4 * mv[j]; }
  const arrive = S.noArrive || k.cut ? 0 : Math.min(0.24, 0.05 * dist) * (1 - ease.out((f - sh.a + 4) / 14));
  for (let j = 0; j < 3; j += 2) pos[j] -= ((j ? fz : fx) / fl) * arrive;
  let fov = p.fov + (k.fov - p.fov) * u, roll = (p.roll ?? 0) + ((k.roll ?? 0) - (p.roll ?? 0)) * u;
  const push = S.creep * Math.max(0, f - PSHOTS[id - 1].a);
  let zoom = Math.max(0.82, 1 - push);
  for (const w of S.punch ?? []) zoom *= 1 - PUNCH_K * glide(clamp01((f - (w - 4)) / PUNCH_IN));
  fov *= Math.max(PUNCH_MIN, zoom);
  for (const w of S.kicks ?? []) {
    const n = f - (w - 1);
    if (n < 0 || n >= KICK.length) continue;
    const a = KICK[n], sh = KICK_SHIFT * dist * a;
    roll += rad(KICK_ROLL) * a;
    pos[1] += sh; look[1] += sh; pos[0] += 0.6 * sh * rx; look[0] += 0.6 * sh * rx; pos[2] += 0.6 * sh * rz; look[2] += 0.6 * sh * rz;
  }
  return { pos, look, fov, roll, whip: !!k.whip && u > 0 && u < 1 };
};
export const dofOf = (CAMS: Record<number, ShotCam>) => (id: number, f: number) => {
  const S = CAMS[id], { i, k, p, u } = keyAt(S.keys, f), a = S.cInf[Math.max(0, i - 1)], b = S.cInf[i];
  const focusPt = k.focus && p.focus && u < 1 ? lerp3(p.focus, k.focus, u) : k.focus;
  return { cInf: 1.45 * (a + (b - a) * u), focus: focusPt ? (() => focusPt) : (undefined as undefined | ((f: number) => V3)) };
};

// ---------------- room shell ----------------
export type ShellMats = { floor: THREE.Material; low: THREE.Material; wall: THREE.Material; rail: THREE.Material; ceil: THREE.Material };
/** floor, ceiling and three walls (x -4..4, z -3..3, camera side open): low panel to 1.0 m, rail, upper wall; `holes`
 *  are window rectangles [x0, x1, y0, y1] cut into the back wall (above the rail) */
export const roomShell = (walls: Batch, things: Batch, M: ShellMats, holes: [number, number, number, number][] = [], floorRep: [number, number] = [3.2, 2.4]) => {
  walls.add(quad(V(-4, 0, 3), V(4, 0, 3), V(4, 0, -3), V(-4, 0, -3), floorRep[0], floorRep[1]), M.floor);
  walls.add(quad(V(-4, 3.2, -3), V(4, 3.2, -3), V(4, 3.2, 3), V(-4, 3.2, 3)), M.ceil);
  // UVs in metres (u along the wall, v up), so painted textures tile at their own scale
  const back = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material) => walls.add(quad(V(x0, y0, -3), V(x1, y0, -3), V(x1, y1, -3), V(x0, y1, -3), x1, y1, x0, y0), m);
  const left = (y0: number, y1: number, m: THREE.Material) => walls.add(quad(V(-4, y0, 3), V(-4, y0, -3), V(-4, y1, -3), V(-4, y1, 3), 6, y1, 0, y0), m);
  const right = (y0: number, y1: number, m: THREE.Material) => walls.add(quad(V(4, y0, -3), V(4, y0, 3), V(4, y1, 3), V(4, y1, -3), 6, y1, 0, y0), m);
  back(-4, 4, 0, 1.0, M.low); left(0, 1.0, M.low); right(0, 1.0, M.low);
  left(1.0, 3.2, M.wall); right(1.0, 3.2, M.wall);
  // upper back wall around the holes: vertical strips between holes, plus pieces below and above each hole
  const hs = [...holes].sort((a, b) => a[0] - b[0]);
  let x = -4;
  for (const [x0, x1, y0, y1] of hs) {
    back(x, x0, 1.0, 3.2, M.wall); back(x0, x1, 1.0, y0, M.wall); back(x0, x1, y1, 3.2, M.wall); x = x1;
  }
  back(x, 4, 1.0, 3.2, M.wall);
  things.add(boxGeo(V(-4, 0.98, -3), V(4, 1.04, -2.96)), M.rail);
  things.add(boxGeo(V(-4, 0.98, -3), V(-3.96, 1.04, 3)), M.rail);
  things.add(boxGeo(V(3.96, 0.98, -3), V(4, 1.04, 3)), M.rail);
};

// ---------------- placements ----------------
export type Stage = { places: Place[]; fx: FxPlace[]; figuren?: import("./spiel").FigurPlatz[] };
/** frame of the stage being built (set by RoomWorld.update), for idle motion of anyone the stage does not animate */
let IDLE_F = 0;
const hashOf = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h / 9973; };
export const PIG_SCALE = 0.27; // 520 design units of pigeon -> ~0.3 m
export const pigeonAt = (key: string, at: V3, o: PigeonOpts, mirror = false, scale = 1): Place => {
  // idle: a small head bob unless the stage drives the nod itself
  // idle nod in 0.1 steps (7 drawings per pigeon) so the canvas only redraws on a visible change
  const nod = o.nod ?? Math.round(3.5 * Math.sin(IDLE_F / 6 + 6.28 * hashOf(key))) / 10;
  const oq = { ...o, peck: q(o.peck ?? 0), nod: q(nod) };
  return { key: `PG|${key}|${JSON.stringify(oq)}`, x: at[0], y: at[1], z: at[2], scale: PIG_SCALE * scale, mirror, draw: (p: Pen) => drawPigeon(p, oq) };
};
export const personAt = (name: string, o: Outfit, x: number, z: number, fo0: FrontOpts, draw?: (p: Pen, fo: FrontOpts) => void, y = 0, mirror = false, scale = 1): Place => {
  const fo = { ...fo0, headTilt: fo0.headTilt ?? 0 };
  return { key: `${name}|${JSON.stringify(fo)}`, x, y, z, mirror, scale, draw: (p: Pen) => (draw ? draw(p, fo) : bodyFront(p, o, fo)) };
};
export const personSide = (name: string, o: Outfit, at: V3, so: SideOpts, mirror = false, scale = 1, draw?: (p: Pen, so: SideOpts) => void): Place => {
  return { key: `SD|${name}|${JSON.stringify(so)}`, x: at[0], y: at[1], z: at[2], mirror, scale, draw: (p: Pen) => (draw ? draw(p, so) : bodySide(p, o, so)) };
};
/** soft floating dust mote on a 64 x 64 canvas */
const fxDust = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,246,222,0.42)"); gr.addColorStop(0.5, "rgba(255,240,210,0.12)"); gr.addColorStop(1, "rgba(255,240,210,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
};
export const contact = (out: Stage, x: number, y: number, z: number, w: number, rot = 0) =>
  out.fx.push({ key: "blob|contact|room", cw: 128, ch: 128, draw: (p) => fxContact(p, "#5d6080"), x, y: y + 0.004, z, w, h: w * 0.72, flat: true, rot });
/** soft radial floor/wall glow pool (e.g. warm streetlamp, window sun patch) */
export const floorPool = (out: Stage, x: number, y: number, z: number, w: number, rgb = "255,214,150", alpha = 0.28) =>
  out.fx.push({
    key: `pool|${rgb}|${alpha}`,
    cw: 128,
    ch: 128,
    draw: (p) => {
      const g = p.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, `rgba(${rgb},${alpha})`);
      gr.addColorStop(0.55, `rgba(${rgb},${alpha * 0.35})`);
      gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    },
    x,
    y: y + 0.006,
    z,
    w,
    h: w,
    flat: true,
    soft: true,
  });
export const card = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, soft = false, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h: (w * ch) / cw, soft, rot });
/** a flat card lying on a surface (folders, maps, papers) */
export const flatCard = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h: (w * ch) / cw, flat: true, rot });

/** 2D canvas surface mounted in 3D space; redraw() always sets tex.needsUpdate = true so WebGL never stalls on frame 0 */
export class LiveCanvas {
  mat: THREE.MeshBasicMaterial;
  mesh: THREE.Mesh;
  private tex: THREE.CanvasTexture;
  private g: CanvasRenderingContext2D;
  private lastKey = "";

  constructor(parent: THREE.Object3D, cw: number, ch: number, w: number, h: number, pos: V3) {
    const cv = document.createElement("canvas");
    cv.width = cw; cv.height = ch;
    this.g = cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.mat);
    this.mesh.position.set(...pos);
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }

  redraw(key: string, fn: (g: CanvasRenderingContext2D, p: Pen) => void) {
    if (key === this.lastKey) return;
    this.lastKey = key;
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    fn(g, new Pen(g));
    this.tex.needsUpdate = true;
  }
}

const discTex = () =>
  ctex("rmSunDisc", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 54, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

const haloTex = () =>
  ctex("rmSunHalo", 256, 256, (g) => {
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const u = Math.hypot(x - 127.5, y - 127.5) / 128;
        const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
        const i = (y * 256 + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = Math.round(255 * Math.min(1, a));
      }
    }
    g.putImageData(im, 0, 0);
  });

type SkyRig = {
  dome: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  sunDisc: THREE.Sprite;
  sunHalo: THREE.Sprite;
  clouds: THREE.Mesh[];
  cloudMaps: Record<"day" | "golden" | "night", THREE.Texture[]>;
  showSun: boolean | ((id: number) => boolean);
  /** der Ort bestimmt selbst, wann die Sonnenscheibe zu sehen ist */ eigeneSonne: boolean;
};

/** auf dem kürzesten Weg von a nach b */
const drehe = (a: THREE.Vector3, b: THREE.Vector3, u: number) => (u <= 0 ? a : u >= 1 ? b : a.applyQuaternion(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(a, b), u)).normalize());

// ---------------- world ----------------
export abstract class RoomWorld {
  root = new THREE.Group();
  whipVel: [number, number] = [0, 0];
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  protected hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private fog: THREE.Fog | null = null;
  private fogCustom = false;
  private skyRig: SkyRig | null = null;
  protected sunCache = new Map<number, THREE.Vector3>();
  /** character cards lit harder by the scene (2026-12-21, TUTORIAL_ANALYSE_2 lever 1): shade = how dark a cast shadow
   *  makes a card (preset ~.8), grad = side gradient factor, side = tint of the side away from the sun */
  charLook?: { shade?: number; grad?: number; body?: number; side?: [number, number, number]; tint?: [number, number, number] };
  /** fixed sun for these shots: dir points from the scene toward the sun, in world space */
  protected fixSun(ids: number[], dir: V3) { const d = V(...dir).normalize(); for (const id of ids) this.sunCache.set(id, d.clone()); }
  /** turn the key light of shot `id`: az degrees from the shot's first camera direction toward screen right (0 =
   *  backlight, 90 = from the right, 125 = front-right), el degrees up. */
  protected seedSun(id: number, azDeg: number, elDeg: number) {
    // a front key (az > 105) lights every face the camera sees: flat. Keep it a side key so half the set is in shade.
    azDeg = Math.sign(azDeg) * Math.min(Math.abs(azDeg), 105);
    const c0 = this.camAt(id, this.PSHOTS[id - 1].a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), rt = V(-fw.z, 0, fw.x);
    const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
    this.sunCache.set(id, fw.multiplyScalar(Math.cos(az)).addScaledVector(rt, Math.sin(az)).multiplyScalar(Math.cos(el)).setY(Math.sin(el)).normalize());
  }
  /** Enable aerial perspective fog on any scene (color defaults to active horizon tone) */
  protected setFog(near = 14, far = 140, color?: string) {
    this.fog = new THREE.Fog(color ?? "#b8d0ec", near, far);
    this.fogCustom = !!color;
  }
  /** Add measured 5-stop Ricks-Clips sky dome, 3-tone painted clouds, HDR glowing sun + halo, and horizon haze */
  protected addSkyDome(opts: { showSun?: boolean | ((id: number) => boolean); clouds?: boolean; fogNear?: number; fogFar?: number } = {}) {
    const R = this.root;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), mat);
    dome.renderOrder = -1; dome.frustumCulled = false; dome.layers.set(NOINK); R.add(dome);
    const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
    sunDisc.renderOrder = -0.5; sunHalo.renderOrder = 5;
    for (const m of [sunDisc, sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    const cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK_NIGHT.cloud)),
    };
    const clouds: THREE.Mesh[] = [];
    if (opts.clouds !== false) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.35, d = 480 + (i % 3) * 55;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudMaps.day[i % 4], color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false }));
        const w = 110 + (i % 4) * 28;
        m.position.set(Math.cos(a) * d, 95 + (i % 4) * 32, Math.sin(a) * d);
        m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
        clouds.push(m); R.add(m);
      }
    }
    this.skyRig = { dome, mat, sunDisc, sunHalo, clouds, cloudMaps, showSun: opts.showSun ?? ((id) => this.PSHOTS[id - 1]?.light === "golden"), eigeneSonne: opts.showSun !== undefined };
    if (!this.fog) this.setFog(opts.fogNear ?? 14, opts.fogFar ?? 140);
  }
  /** floating dust in the light (interiors) */
  protected dust = true;
  /** air and light polish (haze, rays, grain), read by CodeShort; off when unset */
  atmos?: AtmosLook | ((id: number, f: number) => AtmosLook | undefined);
  /** a room (no sky dome): darker interior light, stronger lamps, interior grade */
  get inside() { return !this.skyRig; }
  /** a set's own light on top of the preset (brighter, less saturated rooms) */
  protected ownLight: Partial<LightPreset> | null = null;
  private lightFor(l: ShotRow["light"]) { const L = this.inside ? INSIDE[l] : lightOf(l); return this.ownLight ? { ...L, ...this.ownLight } : L; }

  /** Lichtwerte dieser Welt. Ohne eigenesLicht() (alte Clips) die gemeinsamen. */
  private satz: Pick<LichtSatz, "TONE" | "CHAR"> & Partial<LichtSatz> = { TONE: TONE_ALLE, CHAR: CHAR_ALLE };
  private lichtplan: LichtPlan | null = null;
  /** Neue Clips (CodeShort): eigener Lichtsatz der Zeichenfläche, dazu der Lichtplan (src/lib/look.ts). Mit Lichtplan gelten nur Profil,
   *  Sonne des Orts und Plan. Alte Schalter am Ort wären eine zweite, unsichtbare Entscheidung und werden deshalb abgewiesen. */
  beleuchten(satz: LichtSatz, plan?: LichtPlan) {
    if (plan) {
      const w = this as unknown as Record<string, unknown>, alt = ["ownLight", "charLook", "grade", "poolLook", "ink", "bloom", "atmos"].filter((k) => w[k] !== undefined && w[k] !== null);
      if (alt.length) throw new Error(`Look „${plan.look}“: Der Ort setzt selbst ${alt.join(", ")}. Mit Look-Profil gehört das in den Plan („licht“, docs/LICHT.md)`);
    }
    this.satz = satz; this.lichtplan = plan ?? null;
    if (plan) {
      this.root.traverse((o) => { if (o.userData.fenster !== undefined) this.fenster.push(o); if (o.userData.leuchtet) this.leuchten.push(o as THREE.Mesh); if (o instanceof THREE.PointLight && o.userData.fenster === undefined) this.lichter.push(o); });
      // tiefer am Himmel, sonst sieht eine Kamera auf Augenhöhe nie eine Wolke
      this.skyRig?.clouds.forEach((m, i) => { m.position.y = 62 + ((i * 5) % 4) * 17; });
      // und doppelt so viele: Zwischen neun Wolken ist die Lücke breiter als ein Hochformatbild
      for (const m of [...(this.skyRig?.clouds ?? [])]) {
        const n = new THREE.Mesh(m.geometry, (m.material as THREE.Material).clone()), a = Math.atan2(m.position.z, m.position.x) + Math.PI / 9;
        n.position.set(Math.cos(a) * 560, m.position.y + 14, Math.sin(a) * 560); n.scale.copy(m.scale).multiplyScalar(0.8); n.layers.set(NOINK); this.skyRig!.clouds.push(n); this.root.add(n);
      }
    }
  }
  /** Standort der Kamera im laufenden Bild, gesetzt vor stage() */ protected kamera = new THREE.Vector3(); /** ihre Blickrichtung */ protected zurKamera = new THREE.Matrix4();
  private karten: Figurkarte[] = [];
  private fenster: THREE.Object3D[] = [];
  private leuchten: THREE.Mesh[] = [];
  private lichter: THREE.PointLight[] = [];
  /** Licht des laufenden Bildes, nur mit Look. Gesetzt vor stage() */ protected zustand: Zustand | null = null;
  /** Lampen im Raum, ohne Tageslicht der Fenster */
  protected lampen(): Lampe[] { const k = this.zustand?.lampen ?? 0; return k <= 0 ? [] : this.lichter.map((l) => { l.updateWorldMatrix(true, false); const e = l.matrixWorld.elements; return { bei: [e[12], e[13], e[14]] as V3, kraft: l.visible ? l.intensity * k : 0, reichweite: l.distance || 99 }; }); }
  /** dieselben Lampen mit Farbe, so stark, wie sie Figuren treffen */
  protected quellen() { return this.lichter.filter((l) => l.visible && l.intensity > 0).map((l) => { l.updateWorldMatrix(true, false); const e = l.matrixWorld.elements; return { bei: [e[12], e[13], e[14]] as V3, farbe: l.color.toArray().map((x) => x * l.intensity) as V3, weit: l.distance || 99, abfall: l.decay }; }); }
  private winkelSonne(id: number, azDeg: number, elDeg: number) {
    const c = this.camAt(id, this.PSHOTS[id - 1].a), fw = V(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), rt = V(-fw.z, 0, fw.x), az = rad(azDeg), el = rad(elDeg);
    return fw.multiplyScalar(Math.cos(az)).addScaledVector(rt, Math.sin(az)).multiplyScalar(Math.cos(el)).setY(Math.sin(el)).normalize();
  }
  /** Richtung zur Sonne nach Lichtplan. Achse ist immer die erste Einstellung am Ort, nie die laufende Kamera. */
  private planSonne(S: { winkel: [number, number]; fest: boolean }, achse: number) {
    // shotSun() trägt seinen Standard selbst in sunCache ein; vom Ort stammt die Sonne nur, wenn sie anders gesetzt wurde
    return !S.fest && this.sunCache.has(achse) && !this.standardSonne.has(achse) ? this.sunCache.get(achse)!.clone() : this.winkelSonne(achse, ...S.winkel);
  }
  private standardSonne = new Set<number>();

  constructor(protected camAt: (id: number, f: number) => Cam, protected PSHOTS: ShotRow[]) {
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(3072, 3072);
    this.root.add(this.hemi, this.sun, this.sun.target);
  }
  /** who stands where at frame f of shot id; light = canvas angle the key light comes from */
  protected abstract stage(id: number, f: number, light: number): Stage;
  /** per-frame set animation (clock hands, blinking lights, ...) */
  protected tick(_id: number, _f: number) {}

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** sun frozen per shot, relative to the shot's first camera: az from its forward axis toward screen right, el up */
  protected shotSun(id: number) {
    let s = this.sunCache.get(id);
    if (!s) {
      const sh = this.PSHOTS[id - 1], L = this.lightFor(sh.light), c = this.camAt(id, sh.a);
      const fw = V(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), rt = V(-fw.z, 0, fw.x);
      const az = rad(sh.light === "golden" ? 15 : sh.light === "night" ? -35 : sh.light === "warm" ? 65 : L.az);
      const el = rad(sh.light === "golden" ? 9 : sh.light === "night" ? 28 : L.el);
      s = fw.multiplyScalar(Math.cos(az)).addScaledVector(rt, Math.sin(az)).multiplyScalar(Math.cos(el)).setY(Math.sin(el)).normalize();
      this.sunCache.set(id, s); this.standardSonne.add(id);
    }
    return s;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const sh = this.PSHOTS[id - 1], { TONE, CHAR, KARTE } = this.satz, P = this.lichtplan?.stand(id, f), Z = P?.z;
    const L = Z ? Z.licht : this.lightFor(sh.light), K: Pick<WorldLook, "sky" | "bounce" | "sat"> = Z ? { sky: Z.himmel, bounce: Z.bounce, sat: Z.sat } : lookOf(sh.light);
    this.zustand = Z ?? null;
    TONE.uLampK.value = Z ? Z.lampen : this.inside ? LAMP_INSIDE : 1;
    for (const o of Z ? this.leuchten : []) { const m = o.material as THREE.MeshBasicMaterial & { emissive?: THREE.Color }; (m.emissive ?? m.color).copy(o.userData.aus).lerp(o.userData.leuchtet, Math.min(1, Z!.lampen)); }
    for (const o of Z ? this.fenster : []) { // Licht, Scheibe oder Nachtbild hinter der Scheibe
      if (o instanceof THREE.PointLight) o.intensity = o.userData.fenster * Z!.fenster.licht;
      else { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial; if (o.userData.fenster !== "scheibe") { m.opacity = o.userData.fenster === "nacht" ? Z!.fenster.nacht : 1 - Z!.fenster.nacht; o.visible = m.opacity > 0; } else m.color.set(Z!.fenster.farbe); }
    }
    if (Z && KARTE) { KARTE.uFigLampe.value = Z.figurLampen; KARTE.uGain.value = CARD_K.uGain.value * Z.figurHell; }
    const c = this.camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = KAMERA_NAH; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    if (c.whip && f > sh.a) {
      const cp = this.camAt(id, f - 1);
      const pCam = new THREE.PerspectiveCamera(cp.fov, cam.aspect, cam.near, cam.far);
      pCam.position.set(...cp.pos); pCam.up.set(0, 1, 0); pCam.lookAt(...cp.look); pCam.rotateZ(cp.roll); pCam.updateMatrixWorld();
      const fp = V(...c.look).project(cam), pp = V(...c.look).project(pCam);
      const dx = THREE.MathUtils.clamp((fp.x - pp.x) * 0.28, -0.14, 0.14);
      const dy = THREE.MathUtils.clamp((fp.y - pp.y) * 0.28, -0.14, 0.14);
      this.whipVel = Math.hypot(dx, dy) > 0.008 ? [dx, dy] : [0, 0];
    } else {
      this.whipVel = [0, 0];
    }
    const focus = V(...c.look), dist = cam.position.distanceTo(focus), sunDir = P ? drehe(this.planSonne(P.von, P.achse), this.planSonne(P.nach, P.achse), P.u) : this.shotSun(id);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 4, 7, 36);
    if (sh.light === "golden") Rr = Math.max(Rr, 14);
    this.sun.position.copy(focus).addScaledVector(sunDir, 60); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 160; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * Math.max(1, Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const CL = this.charLook;
    if (CL) {
      if (CL.shade !== undefined) CHAR.uCharShade.value = CL.shade;
      if (CL.grad !== undefined) CHAR.uGrad.value = L.charGrad * CL.grad;
      if (CL.body !== undefined) CHAR.uBodyGrad.value = L.bodyGrad * CL.body;
      if (CL.side) CHAR.uSideTint.value.set(...CL.side);
      if (CL.tint) CHAR.uCharTint.value.set(...CL.tint);
    }
    if (this.skyRig) {
      const su = this.skyRig.mat.uniforms;
      K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
      const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
      su.e.value.set(e[1], e[2], e[3], e[4]);
      this.skyRig.dome.position.copy(cam.position);
      const scheibe = Z && !this.skyRig.eigeneSonne ? Z.scheibe : 1;
      const showSun = Z && !this.skyRig.eigeneSonne ? scheibe > 0 : typeof this.skyRig.showSun === "function" ? this.skyRig.showSun(id) : this.skyRig.showSun;
      this.skyRig.sunDisc.visible = this.skyRig.sunHalo.visible = showSun;
      if (showSun) {
        this.skyRig.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
        this.skyRig.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.8)));
        this.skyRig.sunHalo.position.copy(this.skyRig.sunDisc.position);
        this.skyRig.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
        (this.skyRig.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc === "#000000" ? "#fff0cc" : L.sunDisc).multiplyScalar(1.3);
        for (const s of [this.skyRig.sunDisc, this.skyRig.sunHalo]) (s.material as THREE.SpriteMaterial).opacity = scheibe;
      }
      const cSet = Z ? this.skyRig.cloudMaps[Z.wolken] : sh.light === "golden" ? this.skyRig.cloudMaps.golden : sh.light === "night" ? this.skyRig.cloudMaps.night : this.skyRig.cloudMaps.day;
      for (let i = 0; i < this.skyRig.clouds.length; i++) {
        const m = this.skyRig.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
        m.lookAt(cam.position.x, m.position.y, cam.position.z);
        mat.map = cSet[i % 4];
        if (Z) mat.opacity = Z.wolkenDeckung;
      }
    }
    if (this.fog) {
      if (!this.fogCustom) untone(K.sky.c[0] ?? L.fog, this.fog.color);
      scene.fog = this.fog;
      scene.background = this.skyRig ? null : this.fog.color;
    } else {
      scene.fog = null;
      scene.background = new THREE.Color(untone(L.fog));
    }
    this.tick(id, f);
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const light = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    IDLE_F = f; this.kamera.copy(cam.position); this.zurKamera.copy(cam.matrixWorldInverse);
    const st = this.stage(id, f, light);
    if (this.dust && !Z) for (let i = 0; i < 18; i++) { // mit Look aus: scharf gestellt sind es weiße Punkte an der Wand
      // motes around the look point: slow sideways sway, a slow rise that wraps
      const h1 = hashOf("d" + i), h2 = hashOf("e" + i), h3 = hashOf("g" + i);
      const y = ((h2 + f * 0.0016 * (0.6 + h3)) % 1) * 1.6 - 0.6;
      st.fx.push({ key: "dust", cw: 64, ch: 64, draw: fxDust, soft: true, w: 0.008 + 0.008 * h3, h: 0.008 + 0.008 * h3,
        x: focus.x + (h1 - 0.5) * 2.2 + 0.06 * Math.sin(f / 37 + i), y: focus.y + y, z: focus.z + (h3 - 0.5) * 1.6 });
    }
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const a = this.actor(ai++), s = p.scale ?? 1, d = cam.position.distanceTo(V(p.x, p.y + 1.1 * s, p.z)) / s;
      // drawing size by distance; the biggest canvas only for true close-ups (it is the slowest thing to redraw)
      const [w, h, k] = d < 2.0 ? [1800, 3000, 3.0] : d < 3.6 ? [1320, 2200, 2.2] : d < 6.5 ? [960, 1600, 1.6] : [480, 800, 0.8];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      // subtle grounded breathing/sway only (motion.md: no jelly wobble)
      const ph = 6.28 * hashOf(p.key.split("|")[0] + ai);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), (p.roll ?? 0) + 0.006 * Math.sin(f / 29 + ph));
      a.mesh.scale.set(p.mirror ? -s : s, s * (1 + 0.004 * Math.sin(f / 16 + ph)), s);
      a.mesh.castShadow = !Z && (L.actorShadow || sh.light === "golden");
      if (Z) a.schatten(Z.figurWirft ? sunDir : null);
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) { this.actors[i].mesh.visible = false; this.actors[i].schatten(null); }
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    let ki = 0;
    for (const F of st.figuren ?? []) for (const l of lagenVon(F)) {
      const k = this.karten[ki] ?? (this.karten[ki] = new Figurkarte(this.root)); ki++;
      k.stelle(F, this.kamera, l.lage, l.anker, l.vor, (key, s, draw) => this.pool.req(key, 1000 * s, kartenHoehe(F) * s, s, draw), !l.anker);
      k.schatten(!l.anker && Z?.figurWirft ? sunDir : null); used.push(k);
    }
    for (let i = ki; i < this.karten.length; i++) { this.karten[i].mesh.visible = false; this.karten[i].schatten(null); }
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
