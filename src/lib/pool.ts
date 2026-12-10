// Motivated light pool (Ricks Clips comparison 2026-11-28): the reference lights the subject from a lamp or window and
// lets the rest of the frame fall into blue-violet shade; ours was evenly bright edge to edge. This screen-space pass
// keeps an ellipse around the shot's focus point as lit (slightly warmed) and pulls everything outside it darker and
// cooler. It multiplies, so it never crushes to pure black.
import { Effect, BlendFunction } from "postprocessing";
import { Uniform, Vector2, Vector3 } from "three";

const frag = /* glsl */ `
uniform vec2 center;
uniform float aspect;
uniform float radius;
uniform float strength;
uniform vec3 shade;
uniform vec3 warm;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 d = (uv - center) * vec2(aspect, 1.0);
  float r = length(d) / radius;
  float out_ = smoothstep(0.45, 1.35, r) * strength;
  float in_ = (1.0 - smoothstep(0.0, 0.7, r)) * strength;
  vec3 c = inputColor.rgb * mix(vec3(1.0), warm, in_);
  c = mix(c, c * shade, out_);
  outputColor = vec4(c, inputColor.a);
}`;

export type PoolLook = { strength: number; radius: number; shade: [number, number, number]; warm: [number, number, number] };
/** per light: how strong the pool is and the shade colour outside it */
export const POOLS: Record<"day" | "warm" | "golden" | "night", PoolLook> = {
  day: { strength: 0.32, radius: 0.62, shade: [0.62, 0.64, 0.86], warm: [1.04, 1.01, 0.96] },
  warm: { strength: 0.68, radius: 0.55, shade: [0.5, 0.5, 0.82], warm: [1.07, 1.01, 0.92] },
  golden: { strength: 0.62, radius: 0.55, shade: [0.52, 0.47, 0.8], warm: [1.08, 1.0, 0.9] },
  night: { strength: 0.55, radius: 0.5, shade: [0.5, 0.55, 0.95], warm: [1.1, 1.02, 0.88] },
};

export class LightPool extends Effect {
  constructor() {
    super("LightPool", frag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["center", new Uniform(new Vector2(0.5, 0.55))],
        ["aspect", new Uniform(0.5625)],
        ["radius", new Uniform(0.55)],
        ["strength", new Uniform(0.5)],
        ["shade", new Uniform(new Vector3(0.5, 0.5, 0.82))],
        ["warm", new Uniform(new Vector3(1.07, 1.01, 0.92))],
      ]),
    });
  }
  /** uv of the lit subject (0..1, y up), frame aspect (w/h) and the look for this shot's light */
  set(cx: number, cy: number, aspect: number, look: PoolLook) {
    const u = this.uniforms;
    (u.get("center")!.value as Vector2).set(Math.min(0.85, Math.max(0.15, cx)), Math.min(0.85, Math.max(0.2, cy)));
    u.get("aspect")!.value = aspect;
    u.get("radius")!.value = look.radius;
    u.get("strength")!.value = look.strength;
    (u.get("shade")!.value as Vector3).set(...look.shade);
    (u.get("warm")!.value as Vector3).set(...look.warm);
  }
}
