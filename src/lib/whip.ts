// Directional camera whip-pan blur (motion.md 5.4): 12-tap gather blur along normalized UV velocity `vel`.
// When dot(vel, vel) < 1e-8 (quiet holds, gentle glides), returns the input pixel untouched at negligible cost.
import { Effect, BlendFunction } from "postprocessing";
import { Uniform, Vector2 } from "three";

const frag = /* glsl */ `
uniform vec2 vel;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (dot(vel, vel) < 1e-8) { outputColor = inputColor; return; }
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 12; i++) {
    vec2 suv = clamp(uv + vel * (float(i) / 11.0 - 0.5), vec2(0.001), vec2(0.999));
    acc += texture2D(inputBuffer, suv).rgb;
  }
  outputColor = vec4(acc / 12.0, inputColor.a);
}`;

export class WhipBlur extends Effect {
  constructor() {
    super("WhipBlur", frag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([["vel", new Uniform(new Vector2())]]),
    });
  }
  setVel(x: number, y: number) {
    (this.uniforms.get("vel")!.value as Vector2).set(x, y);
  }
}
