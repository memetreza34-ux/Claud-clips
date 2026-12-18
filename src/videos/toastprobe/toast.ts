// The hero: a slice of toast you want to eat. Real bread outline with a dark crust ring, a painted crumb (pores, browned
// rim), a thick pad of butter melting over it with gloss, and a butter splash for the landing. Units: metres, lying flat,
// butter side up (+y). Plus the smaller things both sets need: drops, crumbs, steam.
import * as THREE from "three";
import { lam } from "../pigeon/build";
import { ctex, rng } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { untone } from "../pigeon/shade";
import type { V3 } from "../../lib/room";

/** bread outline, 1 unit wide, centred */
const breadShape = (k = 1) => {
  const s = new THREE.Shape(), p = (x: number, y: number): [number, number] => [x * k, y * k];
  s.moveTo(...p(-0.4, -0.46));
  s.quadraticCurveTo(...p(0, -0.49), ...p(0.4, -0.46)); s.quadraticCurveTo(...p(0.455, -0.45), ...p(0.45, -0.38));
  s.lineTo(...p(0.43, 0.1)); s.bezierCurveTo(...p(0.56, 0.2), ...p(0.54, 0.46), ...p(0.3, 0.48));
  s.quadraticCurveTo(...p(0, 0.54), ...p(-0.3, 0.48)); s.bezierCurveTo(...p(-0.54, 0.46), ...p(-0.56, 0.2), ...p(-0.43, 0.1));
  s.lineTo(...p(-0.45, -0.38)); s.quadraticCurveTo(...p(-0.455, -0.45), ...p(-0.4, -0.46));
  return s;
};
const blobShape = (r: number, seed: number, wob = 0.16, n = 60) => {
  const q = rng(seed), a = q() * 6, b = q() * 6, c = q() * 6, s = new THREE.Shape();
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2, R = r * (1 + wob * (Math.sin(2 * t + a) * 0.6 + Math.sin(3 * t + b) * 0.6 + Math.sin(5 * t + c) * 0.3));
    if (i) s.lineTo(R * Math.cos(t), R * Math.sin(t)); else s.moveTo(R * Math.cos(t), R * Math.sin(t));
  }
  return s;
};
const flatUV = (g: THREE.BufferGeometry, k = 1) => {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[2 * i] = p.getX(i) / k + 0.5; uv[2 * i + 1] = p.getY(i) / k + 0.5; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
};
const crumbTex = () => ctex("tpCrumb", 1024, 1024, (g, r) => {
  const gr = g.createRadialGradient(512, 520, 160, 512, 512, 560);
  gr.addColorStop(0, "#f6d08a"); gr.addColorStop(0.55, "#eebc6c"); gr.addColorStop(0.82, "#d08c40"); gr.addColorStop(1, "#a8622a");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 1024, R = 60 + r() * 120, b = g.createRadialGradient(x, y, 0, x, y, R);
    b.addColorStop(0, r() < 0.5 ? "rgba(176,104,40,0.28)" : "rgba(255,226,160,0.3)"); b.addColorStop(1, "rgba(200,130,60,0)"); g.fillStyle = b; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
  for (let i = 0; i < 620; i++) {
    const x = r() * 1024, y = r() * 1024, a = 2 + r() ** 3 * 15, b = a * (0.5 + 0.5 * r());
    g.save(); g.translate(x, y); g.rotate(r() * 3);
    g.fillStyle = "rgba(150,84,30,0.6)"; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(255,232,176,0.55)"; g.beginPath(); g.ellipse(a * 0.15, b * 0.5, a * 0.8, b * 0.45, 0, 0, 7); g.fill(); g.restore();
  }
});
const butterTex = () => ctex("tpButter", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, "#ffe76e"); gr.addColorStop(1, "#ffc928"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const y = 60 + i * 48; g.strokeStyle = i % 2 ? "rgba(255,246,176,0.85)" : "rgba(232,164,16,0.5)"; g.lineWidth = 9 + r() * 10; g.beginPath(); g.moveTo(70 + r() * 60, y); g.bezierCurveTo(190, y - 34, 310, y + 34, 440 - r() * 60, y - 6); g.stroke(); }
});
export const MT = {
  crust: () => lam("tpCrust", () => ({ color: "#9a5424" })), crumb: () => lam("tpCrumbM", () => ({ map: crumbTex(), emissive: "#3a2208" })),
  butter: () => lam("tpButterM", () => ({ map: butterTex(), emissive: "#6a4a00" })), melt: () => lam("tpMelt", () => ({ color: "#ffd23c", emissive: "#6a4a00" })),
  gloss: () => { const m = new THREE.MeshBasicMaterial({ color: untone("#fffbe0") }); return m; },
};
const lay = (g: THREE.BufferGeometry, y: number) => { g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
const mesh = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, ink = true) => {
  const o = new THREE.Mesh(g, m); o.castShadow = ink; o.receiveShadow = true; if (!ink) o.layers.set(NOINK); p.add(o); return o;
};

/** a buttered slice, `w` metres wide; returns the group (origin in its middle) */
export const makeToast = (w: number, butter = true) => {
  const G = new THREE.Group(), H = 0.13;
  mesh(G, lay(new THREE.ExtrudeGeometry(breadShape(1), { depth: H - 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 20 }), -H / 2 + 0.02), MT.crust());
  mesh(G, lay(flatUV(new THREE.ShapeGeometry(breadShape(0.92), 24)), H / 2 + 0.004), MT.crumb());
  const back = flatUV(new THREE.ShapeGeometry(breadShape(0.92), 24)); back.rotateX(Math.PI / 2); back.translate(0, -H / 2 - 0.004, 0); mesh(G, back, MT.crumb());
  if (butter) {
    // melted film, thick pad, gloss
    mesh(G, lay(new THREE.ExtrudeGeometry(blobShape(0.35, 5, 0.1), { depth: 0.008, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 3 }), H / 2), MT.melt());
    mesh(G, lay(flatUV(new THREE.ExtrudeGeometry(blobShape(0.215, 11, 0.12), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.034, bevelSegments: 5 }), 0.56), H / 2 + 0.012), MT.butter());
    const gl = new THREE.Shape(); gl.absellipse(-0.11, 0.1, 0.06, 0.018, 0, 6.29, false, 0.6); mesh(G, lay(new THREE.ShapeGeometry(gl, 16), H / 2 + 0.0735), MT.gloss(), false);
    const g2 = new THREE.Shape(); g2.absellipse(-0.18, 0.02, 0.018, 0.012, 0, 6.29, false, 0.6); mesh(G, lay(new THREE.ShapeGeometry(g2, 12), H / 2 + 0.0735), MT.gloss(), false);
    // two drips over the crust
    for (const [x, z, l] of [[0.2, 0.47, 0.1], [0.06, 0.48, 0.065]] as const) {
      const d = new THREE.CapsuleGeometry(0.036, l, 5, 10); d.scale(1, 1, 0.55); d.translate(x, H / 2 - l / 2 - 0.012, z + 0.008); mesh(G, d, MT.melt());
      const t = new THREE.CapsuleGeometry(0.034, 0.17, 5, 10); t.rotateX(Math.PI / 2); t.scale(1, 0.4, 1); t.translate(x, H / 2 + 0.008, z - 0.1); mesh(G, t, MT.melt());
    }
  }
  G.scale.setScalar(w);
  return G;
};

/** butter bursting out from under a landed slice: flat lobes, thrown drops that arc and stay as dots */
export class Splash {
  root = new THREE.Group();
  private lobes: THREE.Mesh; private gl: THREE.Mesh; private drops: { m: THREE.Mesh; a: number; v: number; up: number; r: number }[] = [];
  constructor(parent: THREE.Object3D, private w: number, seed = 3) {
    const q = rng(seed * 77), s = new THREE.Shape(), n = 160, sp = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * 6.283 + q() * 0.4, l: 0.18 + 0.32 * q(), k: 16 + 30 * q() }));
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2; let R = 0.54;
      for (const z of sp) { const d = Math.atan2(Math.sin(t - z.a), Math.cos(t - z.a)); R += z.l * Math.exp(-d * d * z.k); }
      if (i) s.lineTo(R * Math.cos(t), R * Math.sin(t)); else s.moveTo(R * Math.cos(t), R * Math.sin(t));
    }
    this.lobes = mesh(this.root, lay(new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 }), 0.012), MT.melt());
    const g = new THREE.Shape(); g.absellipse(-0.42, 0.36, 0.09, 0.02, 0, 6.29, false, 0.7); this.gl = mesh(this.root, lay(new THREE.ShapeGeometry(g, 14), 0.046), MT.gloss(), false);
    for (let i = 0; i < 22; i++) {
      const r = 0.025 + 0.055 * q() ** 2, m = mesh(this.root, new THREE.SphereGeometry(r, 12, 9), MT.melt());
      this.drops.push({ m, a: q() * 6.283, v: 0.5 + 1.1 * q(), up: 1.1 + 1.9 * q(), r });
    }
    this.root.scale.setScalar(w); this.root.visible = false; parent.add(this.root);
  }
  /** t = frames since the hit */
  set(t: number, at: V3) {
    this.root.visible = t >= 0; if (t < 0) return;
    this.root.position.set(...at);
    const k = 1 - Math.exp(-t / 2.1), o = 1 + 0.12 * Math.sin(Math.min(1, t / 8) * Math.PI);
    this.lobes.scale.set((0.35 + 0.65 * k) * o, 1, (0.35 + 0.65 * k) * o); this.gl.scale.copy(this.lobes.scale);
    for (const d of this.drops) {
      const T = 2 * d.up / 11, u = Math.min(t / 30, T), x = 0.45 + d.v * (u / T) * 1.0, y = d.up * u - 5.5 * u * u, done = u >= T;
      d.m.position.set(Math.cos(d.a) * x, done ? 0.01 : Math.max(0.01, y * 1.5), Math.sin(d.a) * x);
      d.m.scale.set(done ? 1.35 : 1, done ? 0.35 : 1.15, done ? 1.35 : 1);
    }
  }
}

/** crumbs thrown from a point (slide, hit): deterministic little boxes with gravity */
export class Crumbs {
  private ms: { m: THREE.Mesh; v: V3 }[] = [];
  constructor(parent: THREE.Object3D, n: number, seed: number, size = 0.008, col = "#b87434") {
    const q = rng(seed * 131), mat = lam("tpCr" + col, () => ({ color: col }));
    for (let i = 0; i < n; i++) { const s = size * (0.5 + q()), m = mesh(parent, new THREE.IcosahedronGeometry(s).scale(1.3, 0.7, 1), mat); m.visible = false; this.ms.push({ m, v: [(q() - 0.5) * 1.5, 0.5 + 1.3 * q(), (q() - 0.35) * 1.3] }); }
  }
  set(t: number, at: V3, floor: number, speed = 1) {
    for (const { m, v } of this.ms) {
      m.visible = t >= 0; if (t < 0) continue;
      const u = (t / 30) * speed; let y = at[1] + v[1] * u - 4.9 * u * u, k = u;
      if (y < floor) { k = (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * Math.max(0, at[1] - floor))) / 9.8; y = floor; }
      m.position.set(at[0] + v[0] * k, y + 0.004, at[2] + v[2] * k); m.rotation.set(k * 9, k * 7, 0);
    }
  }
}
