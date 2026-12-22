// Whale-style stand-in for toastrick's Puppet (2026-12-21): same put() call, but the arms are drawn into the card
// (bodyFront arm poses) instead of 3D noodles. A hand point is turned into the nearest drawn pose.
import * as THREE from "three";
import type { ArmPose, FrontOpts, Outfit, Pen } from "../pigeon/toon";
import { Stage, V3, blinkAt, contact, personAt } from "../../lib/room";
import type { Pose } from "../toastrick/puppet";
export { S, hit, path } from "../toastrick/puppet";
export type { Pose } from "../toastrick/puppet";

const poseOf = (at: V3, k: number, h: V3 | null | undefined, side: -1 | 1): ArmPose => {
  if (!h) return "hang";
  const dy = h[1] - (at[1] + 1.13 * k), out = (h[0] - at[0]) * side, front = h[2] - at[2];
  if (dy > 0.32 * k) return out > 0.18 * k ? "up" : "lift";
  if (dy > 0.15 * k) return out > 0.12 * k ? "point" : "lift";
  if (front > 0.12 * k && out < 0.14 * k) return "belly";
  if (dy > -0.12 * k) return out > 0.08 * k ? "point" : "cross";
  if (dy > -0.45 * k) return out > 0.08 * k ? "reach" : "cross";
  return "hang";
};
export class Puppet {
  constructor(_root: THREE.Object3D, private name: string, private o: Outfit, private seed: number, private k = 1, _sleeve = "", private draw?: (p: Pen, fo: FrontOpts) => void, _armK = 1, _gloves = false) {}
  hide() {}
  put(out: Stage, _cam: V3, f: number, light: number, at: V3, p: Pose, hl?: V3 | null, hr?: V3 | null, _bl?: V3, _br?: V3, k = this.k) {
    const tilt = Math.round((p.tilt ?? 0) * 2) / 2, sit = p.mode === "sit";
    const arms: [ArmPose, ArmPose] = p.hands === false ? ["hang", "hang"] : [poseOf(at, k, hl, -1), poseOf(at, k, hr, 1)];
    out.places.push(personAt(this.name, this.o, at[0], at[2], { expr: p.expr, mode: p.mode ?? "stand", phase: p.phase, arms: sit ? undefined : arms, reachLift: 0.2, tilt, light, look: p.look ?? 0, facing: p.facing ?? 0,
      blink: p.expr === "shock" || p.blink === false ? 0 : blinkAt(f, this.seed * 7 + 3), seed: this.seed }, this.draw, at[1], false, k));
    if (!p.noShadow) contact(out, at[0], 0, at[2] + 0.02, 0.62 * k);
  }
}
