// A flat character with two real 3D arms: one call per frame places the card, its shadow and both hands.
import * as THREE from "three";
import { Expr, Outfit, FrontOpts, Pen, SKIN } from "../pigeon/toon";
import { Stage, V3, blinkAt, contact, lerp3, personAt } from "../../lib/room";
import { KID_BODY, Noodle, shoulder } from "../../lib/limbs";
import { glide, clamp01 } from "../../lib/room";

/** eased 0..1 between frames a and b */
export const S = (a: number, b: number, f: number) => glide(clamp01((f - a) / Math.max(1, b - a)));
export const hit = (f: number, at: number, k: number, w: number) => (f < at ? 0 : Math.exp(-(f - at) / k) * Math.sin((f - at) * w));
/** value along keyed points: [frame, point], eased between neighbours */
export const path = (keys: [number, V3][], f: number): V3 => {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  if (i + 1 >= keys.length || f <= keys[0][0]) return keys[f <= keys[0][0] ? 0 : i][1];
  return lerp3(keys[i][1], keys[i + 1][1], S(keys[i][0], keys[i + 1][0], f));
};
export type Pose = { expr: Expr; tilt?: number; look?: number; facing?: -1 | 0 | 1; mode?: FrontOpts["mode"]; phase?: number; noShadow?: boolean; hands?: boolean; blink?: boolean };
export class Puppet {
  private l: Noodle; private r: Noodle;
  /** armK: arm thickness factor (1 = the old sleeve noodles) */
  constructor(root: THREE.Object3D, private name: string, private o: Outfit, private seed: number, private k = 1, sleeve = "#3a2836", private draw?: (p: Pen, fo: FrontOpts) => void, armK = 1, gloves = false) {
    const glove = gloves ? (o.skin ?? SKIN) : undefined;
    this.l = new Noodle(root, sleeve, 0.027 * armK * Math.max(0.8, k), 0.036 * Math.max(0.82, k), glove ? { skin: glove, side: -1 } : undefined); this.r = new Noodle(root, sleeve, 0.027 * armK * Math.max(0.8, k), 0.036 * Math.max(0.82, k), glove ? { skin: glove, side: 1 } : undefined);
    this.hide(); // until the first put(): an unused puppet would leave its hands as dark half-balls at the origin
  }
  hide() { this.l.show(false); this.r.show(false); }
  /** hl / hr: hand points in the room (left / right on screen); without them the arms hang */
  put(out: Stage, cam: V3, f: number, light: number, at: V3, p: Pose, hl?: V3 | null, hr?: V3 | null, bl: V3 = [-0.07, -0.09, 0.04], br: V3 = [0.07, -0.09, 0.04], k = this.k) {
    const c = new THREE.Vector3(...cam), tilt = Math.round((p.tilt ?? 0) * 2) / 2;
    out.places.push(personAt(this.name, this.o, at[0], at[2], { expr: p.expr, mode: p.mode ?? "stand", phase: p.phase, noArms: true, tilt, light, look: p.look ?? 0, facing: p.facing ?? 0, blink: p.expr === "shock" || p.blink === false ? 0 : blinkAt(f, this.seed * 7 + 3), seed: this.seed }, this.draw, at[1], false, k));
    if (!p.noShadow) contact(out, at[0], 0, at[2] + 0.02, 0.62 * k);
    const vis = p.hands !== false; this.l.show(vis); this.r.show(vis); if (!vis) return;
    const kid = this.o.build === "kid", base: [number, number, number] = kid ? KID_BODY : [0.73, 1.13, 0.15];
    // sitting draws the torso low (legs folded): the shoulders drop with it, by the folded part of the legs
    const drop = p.mode === "sit" ? base[0] * (kid ? 0.909 : 0.937) : 0, bd: [number, number, number] = [base[0] - drop, base[1] - drop, base[2]];
    const a = shoulder(at, c, -1, k, tilt, bd), b = shoulder(at, c, 1, k, tilt, bd), hang = (s: V3, d: number): V3 => [s[0] + d * 0.09 * k, s[1] - 0.42 * k + 0.01 * Math.sin(f / 11 + this.seed), s[2] + 0.06];
    this.l.set(a, hl ?? hang(a, -1), hl ? (bl.map((v) => v * k) as V3) : [-0.03 * k, 0, 0.02]); this.r.set(b, hr ?? hang(b, 1), hr ? (br.map((v) => v * k) as V3) : [0.03 * k, 0, 0.02]);
  }
}
