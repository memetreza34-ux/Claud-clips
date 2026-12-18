// Place 4, "wer wirft denn morgens sein Frühstück in die Luft?": you look stern into the lens ("Moment mal"), then fling
// the whole breakfast upward on "wirft". The camera drops low and looks up, follows the slice until it sticks to the
// ceiling butter first; the plate drops back, the mug lands upside down, the egg lands on your head on "Luft".
import * as THREE from "three";
import { lam } from "../pigeon/build";
import { NOINK } from "../pigeon/ink";
import { Stage, V3, card, clamp01, contact, lerp3 } from "../../lib/room";
import { flight } from "../../lib/flight";
import { drawCat } from "../whalefull/kitchen";
import { A, PSHOTS, at } from "./shots";
import { KitchenRoom, PX, TOP, YOU, you } from "./kitchen";
import { Puppet, S, hit, path } from "./puppet";

const W = { moment: at("Moment"), wer: at("wer"), wirft: at("wirft", 2), morgens: at("morgens"), fruehstueck: at("Frühstück", 2), luft: at("Luft", 2) };
const T0 = W.wirft + 2, G = 5, CEIL = 3.17, ME: V3 = [-0.08, -0.2, -1.2], HEADTOP: V3 = [ME[0] + 0.02, 1.27, ME[2] + 0.04];
type Arc = { a: V3; b: V3; t0: number; T: number; spin: number };
const arcAt = (s: Arc, f: number) => {
  const u = clamp01((f - s.t0) / s.T), t = (u * s.T) / 30, Ts = s.T / 30, vy = (s.b[1] - s.a[1] + 0.5 * G * Ts * Ts) / Ts;
  return { p: [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + vy * t - 0.5 * G * t * t, s.a[2] + (s.b[2] - s.a[2]) * u] as V3, r: s.spin * u, done: u >= 1, u };
};
const TOAST: Arc = { a: [PX, TOP + 0.04, -0.56], b: [0.24, CEIL, -0.7], t0: T0, T: W.fruehstueck + 2 - T0, spin: Math.PI * 2 };
const PLATE: Arc = { a: [PX, TOP, -0.56], b: [PX - 0.05, TOP, -0.6], t0: T0, T: W.luft - 8 - T0, spin: Math.PI * 2 };
const MUG: Arc = { a: [-0.1, TOP, -0.64], b: [0.05, TOP, -0.5], t0: T0 + 1, T: W.luft - 4 - T0, spin: Math.PI * 3 };
const EGG: Arc = { a: [-0.36, TOP + 0.08, -0.36], b: HEADTOP, t0: T0 + 1, T: W.luft - 4 - T0, spin: Math.PI * 5 };
const POPS: Arc[] = [{ a: [-0.5, TOP + 0.12, -0.81], b: [-0.9, 0.02, -0.1], t0: T0 + 2, T: 44, spin: Math.PI * 3 }, { a: [-0.5, TOP + 0.12, -0.75], b: [0.9, 0.02, 0.2], t0: T0 + 3, T: 47, spin: Math.PI * 4 }];
const HIT = EGG.t0 + EGG.T;

export const tossFlight = flight([
  { f: A.toss - 12, dur: 0, pos: [0.14, 1.26, 0.62], look: [ME[0], 1.04, ME[2]], toPos: [0.1, 1.24, 0.42], fov: 42, blur: 3 },
  { f: W.wer - 4, dur: 9, pos: [0.62, 0.42, 0.95], look: [0.1, 1.55, -0.8], toPos: [0.58, 0.44, 0.85], fov: 62, roll: -5, blur: 2 },
  { f: W.morgens - 2, dur: 14, pos: [0.62, 1.75, 0.95], toPos: [0.58, 1.85, 0.85], roll: 6, look: (f) => { const p = arcAt(TOAST, f).p; return [p[0] * 0.6 + 0.08, Math.min(2.5, p[1] + 0.1), p[2]]; }, fov: 54, blur: 3 },
  { f: W.fruehstueck + 6, dur: 8, pos: [0.3, 1.32, 1.0], look: [ME[0], 1.1, ME[2]], toPos: [0.26, 1.3, 0.86], fov: 46, blur: 3 },
], A.study + 12, [{ f: W.fruehstueck + 2, k: 0.5 }, { f: HIT, k: 0.8 }]);

export class TossWorld extends KitchenRoom {
  private me: Puppet; private egg = new THREE.Group(); private yolk = new THREE.Group(); private drip: THREE.Mesh; private drops: THREE.Mesh[] = [];
  constructor() {
    super((_id, f) => tossFlight.cam(f), PSHOTS, [4]);
    this.me = new Puppet(this.root, "you", YOU, 5, 1, "#6e2c22", you);
    const white = lam("tsShell", () => ({ color: "#fff6e6" })), yel = lam("tsYolk", () => ({ color: "#ffb21c" }));
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12).scale(1, 1.3, 1), white); e.castShadow = true; this.egg.add(e); this.root.add(this.egg);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 10, 0, 6.29, 0, 1.3).scale(1.2, 0.35, 1.1), white), y = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10).scale(1, 0.55, 1), yel); y.position.y = 0.02;
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 5), white); const a = i * 1.26; s.position.set(0.08 * Math.cos(a), 0.025, 0.08 * Math.sin(a)); s.rotation.set(0.3 * Math.sin(a), 0, -0.3 * Math.cos(a)); this.yolk.add(s); }
    this.yolk.add(w, y); this.root.add(this.yolk);
    this.drip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8).scale(1, 1.6, 1), lam("tsButter", () => ({ color: "#ffd84a" }))); this.root.add(this.drip);
    for (let i = 0; i < 7; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012 + 0.006 * (i % 3), 8, 6), lam("tsCoffee", () => ({ color: "#6a3a1e" }))); d.layers.set(NOINK); this.root.add(d); this.drops.push(d); }
  }
  protected tick(_id: number, f: number) {
    const t = arcAt(TOAST, f); this.toast.position.set(...t.p); this.toast.rotation.set(t.r, 0.12 + 0.5 * t.u, 0.2 * Math.sin(t.u * 3));
    if (t.done) { const q = Math.exp(-(f - TOAST.t0 - TOAST.T) / 3); this.toast.scale.set(0.21 * (1 + 0.1 * q), 0.21 * (1 - 0.3 * q), 0.21 * (1 + 0.1 * q)); } else this.toast.scale.setScalar(0.21);
    const pl = arcAt(PLATE, f), pq = pl.done ? hit(f, PLATE.t0 + PLATE.T, 3, 1.6) : 0; this.plate.position.set(pl.p[0], pl.p[1] + 0.02 * Math.abs(pq), pl.p[2]); this.plate.rotation.set(pl.r + 0.08 * pq, 0, 0.1 * Math.sin(pl.u * 5));
    const mg = arcAt(MUG, f); this.mug.position.set(mg.p[0], mg.p[1] + (mg.done ? 0.1 : 0), mg.p[2]); this.mug.rotation.set(mg.r, 0.4, 0); this.juice.rotation.z = 0.06 * Math.sin(f / 5);
    this.drops.forEach((d, i) => { const g = arcAt({ ...MUG, t0: MUG.t0 + 3 + i * 1.5, b: [MUG.b[0] + 0.12 * Math.sin(i * 2), 0.01, MUG.b[2] + 0.2 + 0.05 * i] }, f); d.visible = f > MUG.t0 + 3 + i * 1.5 && !g.done; d.position.set(...g.p); });
    const eg = arcAt(EGG, f); this.egg.visible = !eg.done && f >= EGG.t0 - 30; this.egg.position.set(...(f < EGG.t0 ? EGG.a : eg.p)); this.egg.rotation.z = eg.r;
    this.yolk.visible = eg.done; const sq = eg.done ? 1 + 0.4 * Math.exp(-(f - HIT) / 3) : 1; this.yolk.position.set(...HEADTOP); this.yolk.scale.set(sq, 1 / sq, sq);
    POPS.forEach((s, i) => { const m = i ? this.pop2 : this.pop, g = arcAt(s, f); m.position.set(...(f < s.t0 ? [s.a[0], s.a[1] - 0.02, s.a[2]] as V3 : g.p)); m.rotation.set(f < s.t0 ? Math.PI / 2 : Math.PI / 2 + g.r, 0.3 * i, g.done ? Math.PI / 2 : 0); });
    const du = (f - TOAST.t0 - TOAST.T - 6) / 30; this.drip.visible = du > 0; this.drip.position.set(TOAST.b[0] + 0.03, CEIL - 0.03 - (du > 0 ? 1.5 * (du % 1) ** 2 * 2 : 0), TOAST.b[2] + 0.02); this.drip.scale.y = 1 + 0.6 * (du % 1);
    this.lamp.rotation.z = 0.03 * Math.sin(f / 19) + 0.2 * hit(f, T0 + 10, 20, 0.22); this.motto.rotation.z = 0; this.curt.forEach((g, i) => { g.rotation.x = 0.04 * Math.sin(f / 14 + i); });
    this.hand.rotation.z = -Math.floor(f / 15) * 0.21; this.knife.position.set(0.24, TOP, -0.52); this.knife.rotation.set(0, -0.9, 0, "YXZ");
    this.rag.visible = false; this.smear.mesh.visible = false; this.splash.set(-1, [0, -9, 0]); this.cr1.set(-1, [0, -9, 0], 0, 1); this.cr2.set(-1, [0, -9, 0], 0);
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = tossFlight.cam(f).pos, egged = f >= HIT;
    const ex = f < W.wer - 2 ? "stern" : f < T0 + 4 ? "grin" : f < HIT ? "laugh" : "dazed";
    const fling = S(W.wirft - 5, T0 + 3, f), hand = (s: number): V3 => lerp3([PX * (s > 0 ? 1 : 0) - 0.1 + s * 0.06, TOP + 0.04, -0.62], [ME[0] + s * 0.42, 1.7, -0.9], fling);
    const finger: V3 = [ME[0] + 0.3, 1.2 + 0.02 * Math.sin(f / 3), -1.0];
    const hr: V3 = f < W.wer ? path([[A.toss - 10, [PX - 0.02, TOP + 0.04, -0.6]], [W.moment, finger]], f) : hand(1), hl: V3 = f < W.wer ? [-0.2, TOP + 0.05, -0.68] : hand(-1);
    this.me.put(out, c, f, light, [ME[0], ME[1] + 0.03 * Math.abs(hit(f, HIT, 4, 1.2)), ME[2]], { expr: ex, tilt: egged ? 7 * Math.sin((f - HIT) / 4) : f < W.wer ? 0 : -4 * fling, look: f < W.wer ? 0 : egged ? 0 : 0.0, facing: 0, noShadow: true }, hl, hr);
    if (egged) for (let i = 0; i < 3; i++) { const a = (f - HIT) / 6 + i * 2.09; card(out, "star", 96, 96, (p) => { p.g.fillStyle = "#ffd23c"; p.g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 18 : 44, b = (k / 10) * 6.283 - 1.571; p.g.lineTo(48 + r * Math.cos(b), 48 + r * Math.sin(b)); } p.g.closePath(); p.g.fill(); p.g.lineWidth = 6; p.g.strokeStyle = "#2a2230"; p.g.stroke(); }, HEADTOP[0] + 0.2 * Math.cos(a), HEADTOP[1] + 0.06, HEADTOP[2] + 0.2 * Math.sin(a), 0.07); }
    const cs = f < T0 ? 0 : 2;
    out.places.push({ key: "cat" + cs, x: 0.72, y: 0.92 + 0.08 * Math.max(0, Math.sin((f - T0) / 4)) * (f > T0 && f < T0 + 13 ? 1 : 0), z: -2.56, scale: 0.5, draw: drawCat(cs, light) });
    contact(out, -0.1, TOP - 0.003, -0.6, 0.3 * (1 - 0.7 * S(T0, T0 + 10, f) + 0.7 * S(PLATE.t0 + PLATE.T - 8, PLATE.t0 + PLATE.T, f)));
    return out;
  }
}
