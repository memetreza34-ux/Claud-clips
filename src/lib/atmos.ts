// Air and light polish (tutorial analysis 2026-12-20): the reference films get their "world" from a second pass of
// haze in the depth, light shafts from windows and lamps, dust in the light and a little film grain. All opt-in per
// world (RoomWorld.atmos), so older shorts render as before.
import * as THREE from "three";
import { Effect, EffectAttribute, BlendFunction } from "postprocessing";
import { Uniform, Vector2, Vector3 } from "three";
import { NOINK } from "../videos/pigeon/ink";

export type V3 = [number, number, number];
/** per world: haze colour (linear-ish rgb 0..1), where it starts and is full (metres from the camera), its maximum,
 *  screen-space rays from one bright source (a window, the sun, a lamp) and film grain */
export type AtmosLook = {
  haze: V3; near: number; far: number; max: number;
  rays?: { at: V3 | ((f: number) => V3); strength: number; color?: V3; decay?: number };
  grain?: number;
};

const hazeFrag = /* glsl */ `
uniform vec3 hazeCol;
uniform float hNear;
uniform float hFar;
uniform float hMax;
uniform vec2 lightUv;
uniform float rayK;
uniform vec3 rayCol;
uniform float decay;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  float d = -getViewZ(depth);
  float k = smoothstep(hNear, hFar, d) * hMax;
  vec3 c = mix(inputColor.rgb, hazeCol, k);
  if (rayK > 0.0) {
    // crepuscular rays: march toward the light, gather what is bright on the way, fade with distance
    vec2 dt = (lightUv - uv) / 48.0;
    float j = fract(sin(dot(uv * 1000.0, vec2(12.9898, 78.233))) * 43758.5453);
    vec2 p = uv + dt * j; float w = 1.0; vec3 acc = vec3(0.0);
    for (int i = 0; i < 48; i++) {
      p += dt;
      vec3 s = texture2D(inputBuffer, clamp(p, 0.001, 0.999)).rgb;
      float l = max(0.0, dot(s, vec3(0.3, 0.55, 0.15)) - 0.8);
      acc += s * l * w; w *= decay;
    }
    float edge = smoothstep(1.4, 0.2, length((uv - lightUv) * vec2(0.5625, 1.0)));
    c += rayCol * acc * (rayK / 48.0) * (0.35 + 0.65 * edge);
  }
  outputColor = vec4(c, inputColor.a);
}`;

export class HazeRays extends Effect {
  constructor() {
    super("HazeRays", hazeFrag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([
        ["hazeCol", new Uniform(new Vector3(0.6, 0.62, 0.7))], ["hNear", new Uniform(4)], ["hFar", new Uniform(40)], ["hMax", new Uniform(0)],
        ["lightUv", new Uniform(new Vector2(0.5, 0.8))], ["rayK", new Uniform(0)], ["rayCol", new Uniform(new Vector3(1, 0.9, 0.75))], ["decay", new Uniform(0.965)],
      ]),
    });
  }
  set(a: AtmosLook | undefined, f: number, cam: THREE.PerspectiveCamera) {
    const u = this.uniforms;
    if (!a) { u.get("hMax")!.value = 0; u.get("rayK")!.value = 0; return; }
    (u.get("hazeCol")!.value as Vector3).set(...a.haze);
    u.get("hNear")!.value = a.near; u.get("hFar")!.value = a.far; u.get("hMax")!.value = a.max;
    if (a.rays) {
      const at = typeof a.rays.at === "function" ? a.rays.at(f) : a.rays.at, p = new THREE.Vector3(...at).project(cam);
      // a source behind the camera would throw rays the wrong way: fade them out
      const behind = p.z > 1 ? 0 : 1;
      (u.get("lightUv")!.value as Vector2).set((p.x + 1) / 2, (p.y + 1) / 2);
      u.get("rayK")!.value = a.rays.strength * behind;
      (u.get("rayCol")!.value as Vector3).set(...(a.rays.color ?? [1, 0.9, 0.75]));
      u.get("decay")!.value = a.rays.decay ?? 0.965;
    } else u.get("rayK")!.value = 0;
  }
}

const grainFrag = /* glsl */ `
uniform float amount;
uniform float seed;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  float n = h(floor(uv * vec2(1080.0, 1920.0) / 1.6)) - 0.5;
  float l = dot(inputColor.rgb, vec3(0.3, 0.55, 0.15));
  outputColor = vec4(inputColor.rgb + n * amount * (0.4 + 0.6 * (1.0 - abs(l - 0.5) * 2.0)), inputColor.a);
}`;
/** fine film grain, strongest in the mid-tones, new pattern every frame (deterministic by frame) */
export class Grain extends Effect {
  constructor() {
    super("Grain", grainFrag, { blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, Uniform>([["amount", new Uniform(0)], ["seed", new Uniform(0)]]) });
  }
  set(amount: number, f: number) { this.uniforms.get("amount")!.value = amount; this.uniforms.get("seed")!.value = (f * 7.13) % 100; }
}

/** the beam's light: bright at the opening (v = 1), gone at the far end, soft streaks across */
const beamTex = (stripes: number, seed: number) => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const v = 1 - y / 255, u = x / 255, along = Math.pow(v, 1.3) * Math.min(1, v / 0.08) * Math.min(1, (1 - v) / 0.04 + 0.0);
    const s = 0.7 + 0.3 * Math.sin(u * stripes * 6.2831 + seed) * Math.sin(u * stripes * 2.7 + seed * 1.7);
    const a = Math.max(0, Math.min(1, along * s)) * 255, o = (y * 256 + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = a; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// ---- light shafts as geometry: a soft additive beam from an opening (window, door, lamp shade) ----
const beamVert = /* glsl */ `
varying float vT; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main() {
  vUv = uv; vT = uv.y;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const beamFrag = /* glsl */ `
uniform vec3 col; uniform float k; uniform float stripes; uniform float seed;
varying float vT; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main() {
  float face = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float along = pow(vT, 1.3) * smoothstep(0.0, 0.08, vT);
  float s = 0.75 + 0.25 * sin(vUv.x * stripes * 6.2831 + seed) * sin(vUv.x * stripes * 2.7 + seed * 1.7);
  gl_FragColor = vec4(col * k * face * along * s, 1.0);
}`;
/** a beam of light from `from` (the opening) toward `to` (where it lands): an open cone frustum, radius r0 at the
 *  opening and r1 at the far end; strongest at the opening, gone at the floor; k = brightness (0.05 .. 0.3) */
export const beam = (parent: THREE.Object3D, from: V3, to: V3, r0: number, r1: number, col: V3, k: number, opts: { square?: boolean; stripes?: number; seed?: number } = {}) => {
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), L = A.distanceTo(B);
  const g = new THREE.CylinderGeometry(r0, r1, L, opts.square ? 4 : 24, 1, true);
  if (opts.square) g.rotateY(Math.PI / 4);
  // uv.y = 1 at the opening (top of the cylinder), 0 at the far end
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: beamTex(opts.stripes ?? 5, opts.seed ?? 0), color: new THREE.Color(col[0] * k, col[1] * k, col[2] * k),
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.clone().sub(B).normalize());
  m.layers.set(NOINK); m.renderOrder = 3; m.frustumCulled = false;
  parent.add(m);
  return m;
};

// ---- dust: motes drifting through a box, deterministic by frame, lit only where a beam is ----
const dustTex = (() => { let t: THREE.Texture | null = null; return () => {
  if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
export class Dust {
  private pts: THREE.Points; private base: Float32Array; private ph: Float32Array;
  constructor(parent: THREE.Object3D, private lo: V3, private hi: V3, n = 160, col: V3 = [1, 0.92, 0.78], size = 0.035, opacity = 0.7) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
    this.base = new Float32Array(n * 3); this.ph = new Float32Array(n);
    let s = 12345; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) this.base[i * 3 + k] = lo[k] + r() * (hi[k] - lo[k]); this.ph[i] = r() * 100; }
    pos.set(this.base); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: dustTex(), color: new THREE.Color(...col), size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    this.pts.layers.set(NOINK); this.pts.frustumCulled = false; this.pts.renderOrder = 4; parent.add(this.pts);
  }
  tick(f: number) {
    const a = this.pts.geometry.attributes.position as THREE.BufferAttribute, H = this.hi[1] - this.lo[1];
    for (let i = 0; i < a.count; i++) {
      const p = this.ph[i], t = f / 30;
      a.setXYZ(i, this.base[i * 3] + 0.06 * Math.sin(t * 0.5 + p), this.lo[1] + ((this.base[i * 3 + 1] - this.lo[1] + t * 0.02 * (0.5 + (p % 1))) % H), this.base[i * 3 + 2] + 0.05 * Math.cos(t * 0.4 + p * 1.3));
    }
    a.needsUpdate = true;
  }
}
