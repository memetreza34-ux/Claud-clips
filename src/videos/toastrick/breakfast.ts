// Place 2, the breakfast (the probe's kitchen run, retimed to the new voice): "Du sitzt beim Frühstück" pulls out from the
// buttered slice, the toaster pops and a yawn swings the hand into the plate on "stößt", the slice creeps over the edge,
// half a turn, "Klatsch" on the butter; a dead-pan look into the lens on "natürlich", back down to the splat.
import * as THREE from "three";
import type { Expr } from "../pigeon/toon";
import { Stage, V3, blinkAt, card, clamp01, contact, ease, floorPool, glide, lerp3 } from "../../lib/room";
import { flight } from "../../lib/flight";
import { drawCat } from "../whalefull/kitchen";
import { A, PSHOTS, at } from "./shots";
import { KitchenRoom, PX, TOP, YOU, bird, dash, puff, you } from "./kitchen";
import { Puppet } from "./puppet";

const W = { stell: A.breakfast + 2, du: at("Du", 2), fruehstueck: at("Frühstück", 1), stoesst: at("stößt"), teller: at("Teller", 2), toast2: at("Toast", 2), rutscht: at("rutscht"),
  ueber: at("über", 1), kante: at("Tischkante.", 1), klatsch: at("Klatsch,"), natuerlich: at("natürlich"), butter: at("Butter.", 1) };
const HIT = W.stoesst + 1, OFF = W.kante + 11, LAND = W.klatsch - 1, LZ = 0.14, LOOK = W.natuerlich + 10;
const S = (a: number, b: number, f: number) => glide((f - a) / (b - a));
const pulse = (f: number, t: number, k: number, w: number) => (f < t ? 0 : Math.exp(-(f - t) / k) * Math.sin((f - t) * w));
const plateZ = (f: number) => -0.56 + 0.2 * ease.out((f - HIT) / 12) + 0.08 * S(HIT + 16, W.toast2 + 4, f);
const plateTip = (f: number) => 0.32 * S(W.teller + 6, W.toast2 + 6, f) + 0.07 * pulse(f, HIT, 9, 1.1) - 0.1 * S(OFF, OFF + 8, f) + 0.06 * pulse(f, OFF, 8, 0.9);
const slice = (f: number): { p: V3; r: number } => {
  const z = plateZ(f), hop = 0.05 * Math.max(0, Math.sin(clamp01((f - HIT) / 9) * Math.PI)), sl = clamp01((f - W.toast2) / (W.kante + 3 - W.toast2)) ** 1.15 * 0.2, tip = plateTip(f);
  const ride: V3 = [PX, TOP + 0.036 + hop - Math.sin(tip) * sl * 0.9, z + sl];
  if (f < W.kante + 3) return { p: ride, r: tip };
  const h = (f - W.kante - 3) / (OFF - W.kante - 3), p0: V3 = [PX, TOP + 0.036 - Math.sin(0.32) * 0.18, -0.28 + 0.2];
  if (f < OFF) return { p: [PX, p0[1] - 0.03 * h * h, p0[2] + 0.035 * h], r: 0.32 + 0.54 * h * h + 0.05 * Math.sin(h * 12) * (1 - h) };
  const u = clamp01((f - OFF) / (LAND - OFF));
  return { p: [PX, p0[1] - 0.03 + (0.022 - p0[1] + 0.03) * u ** 1.65, p0[2] + 0.035 + (LZ - p0[2] - 0.035) * u], r: 0.86 + (Math.PI - 0.86) * u ** 0.9 };
};

export const breakfastFlight = flight([
  { f: A.breakfast - 12, dur: 0, pos: [0.38, 1.16, 0.08], look: [PX, TOP + 0.02, -0.56], toPos: [0.36, 1.18, 0.12], fov: 38, blur: 4 },
  { f: W.stell + 9, dur: 18, pos: [0.22, 1.4, 1.62], look: [0.02, 1.06, -1.0], toPos: [-0.08, 1.36, 1.36], fov: 44, blur: 2.5 },
  { f: W.stoesst - 9, dur: 12, pos: [0.66, 1.24, 0.66], look: [0.3, 0.83, -0.66], toPos: [0.74, 1.08, 0.5], fov: 44, blur: 3 },
  { f: W.teller - 3, dur: 12, pos: [0.98, 0.96, 0.4], look: [0.36, 0.84, -0.4], toPos: [1.06, 0.88, 0.36], fov: 42, blur: 4 },
  { f: W.rutscht - 4, dur: 10, pos: [0.98, 0.9, 0.62], look: (f) => { const p = slice(f).p; return [p[0] - 0.02, p[1] + 0.02, p[2] - 0.04]; }, toPos: [0.84, 0.82, 0.68], fov: 38, blur: 5 },
  { f: W.ueber - 1, dur: 9, pos: [0.64, 0.5, 0.66], look: (f) => { const p = slice(f).p; return [p[0] - 0.04, p[1] - 0.02, p[2] - 0.05]; }, toPos: [0.56, 0.46, 0.58], fov: 46, roll: -4, blur: 3 },
  { f: OFF - 1, dur: 7, pos: (f) => [0.66, Math.max(0.26, slice(f).p[1] + 0.12), 1.02], look: (f) => { const p = slice(f).p; return [p[0], Math.max(0.08, p[1] + 0.03), p[2]]; }, fov: 40, blur: 5 },
  { f: LAND + 1, dur: 8, pos: [0.52, 0.34, 0.96], look: [PX, 0.06, LZ], toPos: [0.5, 0.36, 0.86], fov: 40, blur: 4 },
  { f: LOOK, dur: 11, pos: [0.08, 1.22, 0.3], look: [-0.06, 1.24, -1.2], toPos: [0.06, 1.22, 0.12], fov: 40, blur: 3 },
  { f: W.butter - 4, dur: 11, pos: [0.46, 0.3, 0.52], look: [PX, 0.03, LZ], toPos: [0.44, 0.24, 0.4], fov: 40, blur: 4 },
], A.tv + 12, [{ f: HIT, k: 0.6 }, { f: LAND, k: 1 }]);

export class BreakfastWorld extends KitchenRoom {
  private me: Puppet;
  constructor() { super((_id, f) => breakfastFlight.cam(f), PSHOTS, [2]); this.me = new Puppet(this.root, "you", YOU, 5, 1, "#6e2c22", you); }
  protected tick(_id: number, f: number) {
    const t = slice(f), q = f >= LAND ? Math.exp(-(f - LAND) / 3) : 0;
    this.toast.position.set(t.p[0], t.p[1] + (f >= LAND ? 0.04 * Math.max(0, Math.sin((f - LAND) / 2.4)) * Math.exp(-(f - LAND) / 4) : 0), t.p[2]); this.toast.rotation.set(t.r, 0.12 + 0.25 * S(HIT, HIT + 12, f), 0); this.toast.scale.set(0.21 * (1 + 0.12 * q), 0.21 * (1 - 0.35 * q), 0.21 * (1 + 0.12 * q));
    this.splash.set(f - LAND, [PX, 0.004, LZ]); this.cr1.set(f - HIT, [PX, TOP + 0.05, plateZ(HIT)], TOP, 1); this.cr2.set(f - LAND, [PX, 0.04, LZ], 0.0);
    this.plate.position.set(PX, TOP + 0.02 * Math.abs(pulse(f, HIT, 7, 1.2)), plateZ(f)); this.plate.rotation.set(plateTip(f), 0, 0.05 * pulse(f, HIT, 8, 1.4));
    this.mug.position.set(-0.1, TOP + 0.012 * Math.abs(pulse(f, HIT, 6, 1.5)), -0.64); this.mug.rotation.z = 0.12 * pulse(f, HIT, 8, 1.2); this.juice.rotation.z = 0.1 * pulse(f, HIT, 9, 1.0);
    for (const [m, z, d] of [[this.pop, -0.812, 0], [this.pop2, -0.752, 2]] as const) { const u = (f - W.fruehstueck - d) / 18, y = u < 0 ? 0 : u < 1 ? 0.3 * 4 * u * (1 - u) + 0.05 * u : 0.05; m.position.set(-0.5, TOP + 0.11 + y, z); m.rotation.set(Math.PI / 2, 0, u > 0 && u < 1 ? 0.25 * Math.sin(u * 6.28) : 0); }
    this.lamp.rotation.z = 0.03 * Math.sin(f / 19) + 0.14 * pulse(f, HIT, 26, 0.2); this.motto.rotation.z = f < LAND ? 0 : -0.36 * (1 - Math.exp(-(f - LAND) / 8) * Math.cos((f - LAND) * 0.5));
    this.curt.forEach((g, i) => { g.rotation.x = 0.04 * Math.sin(f / 14 + i); g.rotation.z = 0.025 * Math.sin(f / 17 + i * 2); }); this.hand.rotation.z = -Math.floor(f / 15) * 0.21;
    const st = Math.sin((f - A.breakfast) / 2.6), k = S(W.du - 3, W.du + 8, f); this.knife.position.set(...lerp3([PX + 0.015 + 0.045 * st, TOP + 0.072, -0.62], [0.24, TOP, -0.52], k)); this.knife.rotation.set(0.1 * (1 - k), -0.9 - 0.25 * st * (1 - k), 0.5 * (1 - k), "YXZ");
    this.rag.visible = false; this.smear.mesh.visible = false;
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = breakfastFlight.cam(f).pos, look = f >= LOOK - 2;
    const at: V3 = [-0.08 + 0.1 * S(HIT, HIT + 12, f), -0.2, -1.2];
    const yawn = f >= W.fruehstueck + 4 && f < HIT - 2, ex: Expr = f < W.du ? "smile" : yawn ? "relief_open" : f < HIT - 1 ? "smile_closed" : look ? "stern" : "shock";
    const tilt = yawn ? -5 : f < HIT ? 2 * Math.sin(f / 16) : look ? 0 : 8 * S(HIT + 4, HIT + 16, f);
    const kn = this.knife.position, hk: V3 = [kn.x + 0.07 * (1 - S(W.du, W.du + 8, f)), kn.y + 0.035, kn.z - 0.06], up: V3 = [0.44, 1.64, -1.1], hitP: V3 = [PX + 0.01, TOP + 0.045, plateZ(HIT) - 0.19], thru: V3 = [PX + 0.02, TOP + 0.05, -0.56], mouth: V3 = [at[0] + 0.37, 1.08, -1.14], tp = this.toast.position;
    let hr: V3, br: V3 = [0.1, -0.08, 0.02];
    if (f < W.du + 8) hr = hk;
    else if (f < HIT - 7) hr = lerp3(hk, up, S(W.fruehstueck - 2, W.fruehstueck + 9, f));
    else if (f < HIT + 5) hr = f < HIT ? lerp3(up, hitP, clamp01((f - HIT + 7) / 7) ** 1.6) : lerp3(hitP, thru, ease.out((f - HIT) / 5));
    else if (f < W.rutscht) hr = lerp3(thru, mouth, S(HIT + 7, HIT + 18, f));
    else if (!look) { hr = lerp3(mouth, [PX - 0.03, Math.max(0.62, tp.y + 0.1), Math.max(-0.2, tp.z - 0.1)], S(W.kante + 2, OFF + 5, f)); br = [0.04, 0.16, 0]; }
    else { hr = [0.26, 0.86, -0.9]; br = [0.1, -0.06, 0]; }
    let hl: V3;
    if (f < W.fruehstueck - 2) hl = [-0.17, TOP + 0.06, -0.66];
    else if (f < HIT + 8) hl = lerp3([-0.17, TOP + 0.06, -0.66], [-0.52, 1.5, -1.12], S(W.fruehstueck - 1, W.fruehstueck + 10, f));
    else if (!look) hl = lerp3([-0.52, 1.5, -1.12], [at[0] - 0.3, 1.08, -1.14], S(HIT + 8, HIT + 18, f));
    else hl = [-0.4, 0.86, -0.9];
    this.me.put(out, c, f, light, at, { expr: ex, tilt, look: f < W.du ? 0.5 : f < HIT - 8 ? -0.2 : look ? 0 : 0.8, facing: f < HIT - 10 || look ? 0 : 1, noShadow: true }, hl, hr, [-0.09, -0.1, 0.02], br);
    const cs = f < HIT ? 0 : f > LAND - 2 && f < LAND + 22 ? 2 : 1, jump = f > LAND ? 0.1 * Math.max(0, Math.sin((f - LAND) / 4)) * Math.exp(-(f - LAND) / 10) : 0;
    out.places.push({ key: "cat" + cs, x: 0.72, y: 0.92 + jump, z: -2.56, scale: 0.5, draw: drawCat(cs, light) });
    for (let i = 0; i < 4; i++) { const u = ((f / 46 + i / 4) % 1), m = this.mug.position; card(out, "puff", 128, 128, puff, m.x + 0.025 * Math.sin(u * 7 + i), m.y + 0.13 + 0.2 * u, m.z, 0.06 + 0.1 * u, true); const k = ((f / 40 + i / 4) % 1); card(out, "puff", 128, 128, puff, 0.31 - 0.09 * k, 1.06 + 0.24 * k, -2.66, 0.08 + 0.15 * k, true); if (f < HIT) card(out, "puff", 128, 128, puff, PX + 0.03 * Math.sin(u * 6 + i), TOP + 0.08 + 0.14 * u, -0.56, 0.05 + 0.07 * u, true); }
    const bu = (f - W.stell) / 70; if (bu > 0 && bu < 1) card(out, "bird" + (Math.floor(f / 4) % 2), 128, 96, bird(Math.floor(f / 4) % 2 === 0), -1.3 + 1.9 * bu, 2.0 + 0.08 * Math.sin(bu * 8), -3.5, 0.14);
    if (f >= HIT && f < HIT + 5) card(out, "dash", 240, 140, dash, PX - 0.02, TOP + 0.14, plateZ(f) - 0.1, 0.2, false, 0.9);
    if (f > W.kante && f < LAND + 2) contact(out, PX, 0.002, LZ, 0.12 + 0.2 * clamp01((f - OFF) / 30)); contact(out, PX, TOP - 0.003, Math.min(plateZ(f), -0.33), 0.36); contact(out, -0.1, TOP - 0.003, -0.64, 0.16);
    floorPool(out, -0.5, 0, 0.3, 1.9, "255,236,190", 0.3);
    void blinkAt; void THREE;
    return out;
  }
}
