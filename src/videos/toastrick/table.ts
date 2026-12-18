// Place 7, the table: the slice turns only half way off the normal table (dashed half circle) and lands butter down; a
// tape measure says "76 cm - zu niedrig". On "drei Meter hoch" the legs shoot up to 3 m; from up there the cat nudges a
// slice off: a whole turn, butter up. You can't reach your coffee any more (the cat drinks it), so you grow into a giant,
// grab the mug, trip over that slice and bang your head on the table edge on "Schädel" (stars and a plaster, no gore).
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { NOINK } from "../pigeon/ink";
import type { Pen } from "../pigeon/toon";
import { Stage, V3, card, clamp01, contact, floorPool, personAt } from "../../lib/room";
import { flight } from "../../lib/flight";
import { drawCat } from "../whalefull/kitchen";
import { makeToast } from "../toastprobe/toast";
import { A, PSHOTS, at } from "./shots";
import { KitchenRoom, YOU, you } from "./kitchen";
import { Puppet, S, hit } from "./puppet";

const K = { passiert: at("passiert"), toast: at("Toast", 3), tisch: at("Tisch", 1), niedrig: at("niedrig"), brauchst: at("brauchst"), tisch2: at("Tisch", 2), meter: at("Meter"), hoch: at("hoch"),
  schafft: at("schafft"), toast2: at("Toast", 4), drehung: at("Drehung"), kommst: at("kommst"), kaffee: at("Kaffee"), dann: at("Dann"), groesser: at("größer"), geht: at("Geht"),
  riese: at("Riese"), stolpern: at("Stolpern"), schaedel: at("Schädel") };
const T0P = 0.765, HIGH = 3.0, X1 = 0.78, ZF = -0.2, G = 9.8;
const h = (f: number) => T0P + (HIGH - T0P) * S(K.tisch2, K.hoch + 2, f);
// slice 1: slides off the front edge of the low table, half a turn, butter down
const S1 = { p0: K.passiert, p1: K.toast + 2, land: K.toast + 12, x: 0.35, z0: -0.5, zl: 0.16 };
const s1 = (f: number): { p: V3; r: number } => {
  if (f < S1.p1) { const u = S(S1.p0, S1.p1, f); return { p: [S1.x, T0P + 0.03, S1.z0 + (ZF + 0.04 - S1.z0) * u], r: 0 }; }
  const u = clamp01((f - S1.p1) / (S1.land - S1.p1)); return { p: [S1.x, T0P + 0.03 - (T0P + 0.01) * u * u, ZF + 0.04 + (S1.zl - ZF - 0.04) * u], r: Math.PI * u ** 0.9 };
};
// slice 2: from the 3 m table off the right edge, a whole turn, butter up, lands where the giant will stand
const S2 = { p0: K.schafft - 2, p1: K.schafft + 10, x0: 0.45, z: -0.48, land: K.drehung + 2, xl: 2.12 };
const s2 = (f: number): { p: V3; r: number } => {
  if (f < S2.p1) { const u = S(S2.p0, S2.p1, f); return { p: [S2.x0 + (X1 + 0.02 - S2.x0) * u, HIGH + 0.03, S2.z], r: 0 }; }
  const u = clamp01((f - S2.p1) / (S2.land - S2.p1)); return { p: [X1 + 0.02 + (S2.xl - X1) * u, HIGH + 0.03 - (HIGH + 0.01) * u * u, S2.z], r: -2 * Math.PI * u ** 0.85 };
};
// the giant: feet at GX, k = 2; trips on "Stolpern" and rotates left until the head meets the table's top right corner
const GX = 2.4, GZ = -0.42, GK = 2, HEADC = 1.44, HEADR = 0.26;
const STOP = (() => { for (let t = 0; t < 1.2; t += 0.005) { const hx = GX - HEADC * GK * Math.sin(t), hy = HEADC * GK * Math.cos(t); if (Math.hypot(hx - X1, hy - HIGH) < HEADR * GK) return t; } return 0.5; })();
const FALL0 = K.stolpern - 2, BONK = K.schaedel;
const fall = (f: number) => (f < FALL0 ? 0 : STOP * clamp01((f - FALL0) / (BONK - FALL0)) ** 2 + (f > BONK ? 0.04 * hit(f, BONK, 5, 0.9) : 0));
const kNow = (f: number) => 1 + (GK - 1) * S(K.dann + 2, K.groesser + 6, f);

export const tableFlight = flight([
  { f: A.table - 12, dur: 0, pos: [1.5, 1.05, 1.45], look: [0.35, 0.62, -0.25], toPos: [1.4, 1.0, 1.3], fov: 46, blur: 3 },
  { f: S1.p1 - 4, dur: 8, pos: [1.3, 0.52, 1.15], look: (f) => { const p = s1(f).p; return [p[0], Math.max(0.1, p[1]), p[2]]; }, fov: 44, blur: 4 },
  { f: K.tisch - 6, dur: 12, pos: [1.4, 0.62, 0.95], look: [0.82, 0.46, -0.18], toPos: [1.32, 0.6, 0.85], fov: 44, blur: 3 },
  { f: K.brauchst - 6, dur: 14, pos: [2.4, 1.3, 3.8], look: [0.3, 1.3, -0.6], toPos: [2.5, 1.5, 4.1], fov: 58, blur: 2 },
  { f: K.tisch2, dur: 24, pos: [2.4, 1.9, 4.4], look: (f) => [0.3, 0.75 + (h(f) - 0.7) * 0.8, -0.6], fov: 60, blur: 2 },
  { f: K.schafft - 8, dur: 9, pos: [1.9, 3.3, 1.3], look: [0.6, 3.0, -0.5], toPos: [2.0, 3.25, 1.25], fov: 46, blur: 3 },
  { f: S2.p1 + 2, dur: 16, pos: (f) => [2.7, Math.max(0.5, s2(f).p[1] * 0.8 + 0.5), 1.9], look: (f) => { const p = s2(f).p; return [p[0], Math.max(0.1, p[1]), p[2]]; }, fov: 52, blur: 4 },
  { f: K.drehung + 10, dur: 12, pos: [2.0, 0.32, 1.6], look: [0.7, 2.1, -0.6], toPos: [1.95, 0.34, 1.4], fov: 64, blur: 3 },
  { f: K.dann - 6, dur: 14, pos: [1.2, 2.0, 5.6], look: [1.3, 1.9, -0.5], toPos: [1.2, 2.1, 5.2], fov: 62, blur: 2 },
  { f: K.geht - 2, dur: 12, pos: [2.5, 2.9, 2.5], look: [2.2, 2.85, -0.4], toPos: [2.55, 2.85, 2.3], fov: 50, blur: 3 },
  { f: K.stolpern - 10, dur: 8, pos: [1.3, 1.8, 5.2], look: [1.4, 1.7, -0.4], fov: 64, blur: 2 },
  { f: BONK + 6, dur: 10, pos: [1.25, 2.85, 2.1], look: [0.95, 2.72, -0.45], toPos: [1.25, 2.82, 1.9], fov: 48, blur: 3 },
], A.award + 12, [{ f: S1.land, k: 0.6 }, { f: S2.land, k: 0.5 }, { f: BONK, k: 1.3 }]);

const label = (t: string) => (p: Pen) => { const g = p.g; g.fillStyle = "#ffd23c"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 8; g.beginPath(); g.roundRect(8, 8, 304, 144, 24); g.fill(); g.stroke(); g.fillStyle = "#1e1a2a"; g.textAlign = "center"; g.font = "900 84px 'Arial Black', Arial, sans-serif"; g.fillText(t, 160, 110, 280); };
const stamp = (p: Pen) => { const g = p.g; g.translate(256, 128); g.rotate(-0.18); g.strokeStyle = "#e8322c"; g.lineWidth = 16; g.strokeRect(-230, -80, 460, 160); g.fillStyle = "#e8322c"; g.textAlign = "center"; g.font = "900 84px 'Arial Black', Arial, sans-serif"; g.fillText("ZU NIEDRIG", 0, 30, 420); };
const arc = (full: boolean) => (p: Pen) => { const g = p.g; g.setLineDash([26, 20]); g.lineWidth = 16; g.strokeStyle = "#ffd23c"; g.lineCap = "round"; g.beginPath(); g.arc(256, 256, 200, -Math.PI / 2, full ? 1.3 * Math.PI : Math.PI / 2); g.stroke(); g.setLineDash([]); const a = full ? 1.3 * Math.PI : Math.PI / 2, x = 256 + 200 * Math.cos(a), y = 256 + 200 * Math.sin(a); g.fillStyle = "#ffd23c"; g.beginPath(); g.moveTo(x - 40 * Math.sin(a) * -1, y - 40 * Math.cos(a)); g.lineTo(x + 46 * Math.cos(a), y + 46 * Math.sin(a)); g.lineTo(x - 46 * Math.cos(a), y - 46 * Math.sin(a)); g.fill(); };
const tick = (p: Pen) => { const g = p.g; g.fillStyle = "#3cc060"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 132); g.lineTo(112, 172); g.lineTo(186, 86); g.stroke(); };
const bonk = (p: Pen) => { const g = p.g; g.fillStyle = "#ffd23c"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 10; g.beginPath(); for (let k = 0; k < 18; k++) { const r = k % 2 ? 150 : 236, b = (k / 18) * 6.283; g.lineTo(256 + r * Math.cos(b), 160 + 0.6 * r * Math.sin(b)); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e8322c"; g.textAlign = "center"; g.font = "900 110px 'Arial Black', Arial, sans-serif"; g.fillText("BONK!", 256, 198, 300); };
const star = (p: Pen) => { const g = p.g; g.fillStyle = "#ffd23c"; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 18 : 44, b = (k / 10) * 6.283 - 1.571; g.lineTo(48 + r * Math.cos(b), 48 + r * Math.sin(b)); } g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = "#2a2230"; g.stroke(); };
const plaster = (p: Pen) => { const g = p.g; g.translate(128, 64); g.rotate(0.5); for (const s of [1, -1]) { g.save(); g.rotate(s * 0.8); g.fillStyle = "#f4c8a0"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 6; g.beginPath(); g.roundRect(-90, -22, 180, 44, 18); g.fill(); g.stroke(); g.restore(); } };

export class TableWorld extends KitchenRoom {
  private me: Puppet; private top = new THREE.Group(); private legs: THREE.Mesh[] = []; private chrome: THREE.Mesh[] = []; private tape: THREE.Mesh; private t2 = makeToast(0.21);
  constructor() {
    super((_id, f) => tableFlight.cam(f), PSHOTS, [7], 6);
    this.me = new Puppet(this.root, "you", YOU, 5, 1, "#6e2c22", you); this.root.add(this.t2);
    const wood = lam("tbWood", () => ({ color: "#a8683c" })), steel = lam("tbSteel", () => ({ color: "#d8e0e8" })), cloth = this.M.cloth, tb = new Batch();
    tb.add(boxGeo(V(-0.78, -0.055, -1.02), V(0.78, -0.015, ZF), 0, true), wood); tb.add(quad(V(-0.8, -0.008, ZF + 0.012), V(0.8, -0.008, ZF + 0.012), V(0.8, -0.008, -1.03), V(-0.8, -0.008, -1.03), 4, 2.1), cloth);
    tb.add(new THREE.CylinderGeometry(0.046, 0.046, 0.085, 18).translate(-0.4, 0.042, -0.7), this.M.white); tb.add(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 18).translate(-0.4, 0.096, -0.7), this.M.red);
    tb.build(this.top); this.root.add(this.top);
    for (const [x, z] of [[-0.72, -0.96], [0.66, -0.96], [-0.72, -0.28], [0.66, -0.28]]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06).translate(0, -0.25, 0), wood); l.position.set(x + 0.03, 0, z + 0.03); l.castShadow = true; this.root.add(l); this.legs.push(l);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 12).translate(0, 0.5, 0), steel); c.position.set(x + 0.03, 0, z + 0.03); c.castShadow = true; this.root.add(c); this.chrome.push(c);
    }
    this.tape = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1, 0.004).translate(0, 0.5, 0), lam("tbTape", () => ({ color: "#ffd23c" }))); this.tape.position.set(0.86, 0, ZF + 0.02); this.root.add(this.tape);
    const tm = new THREE.Mesh(new THREE.CircleGeometry(0.004, 4), new THREE.MeshBasicMaterial()); tm.layers.set(NOINK); void tm;
  }
  protected tick(_id: number, f: number) {
    const H = h(f); this.table.visible = false; this.top.position.y = H; this.legs.forEach((l) => (l.position.y = H - 0.015)); this.chrome.forEach((c) => (c.scale.y = Math.max(0.01, H - 0.5)));
    this.tape.visible = f > K.tisch - 10 && f < K.schafft - 6; this.tape.scale.y = H;
    const a = s1(f), q1 = f >= S1.land ? Math.exp(-(f - S1.land) / 3) : 0; this.toast.visible = f < K.brauchst - 6; this.toast.position.set(...a.p); this.toast.rotation.set(a.r, 0.15, 0); this.toast.scale.set(0.21 * (1 + 0.12 * q1), 0.21 * (1 - 0.35 * q1), 0.21 * (1 + 0.12 * q1));
    this.splash.set(f < K.brauchst - 6 ? f - S1.land : -1, [S1.x, 0.004, S1.zl]); this.cr2.set(f - S1.land, [S1.x, 0.04, S1.zl], 0); this.cr1.set(-1, [0, -9, 0], 0, 1);
    const b = s2(f), q2 = f >= S2.land ? Math.exp(-(f - S2.land) / 3) : 0, squash = f > BONK - 18 && f < BONK ? 0 : 0; void squash;
    this.t2.visible = f >= K.tisch2; this.t2.position.set(...(f < K.schafft - 6 ? [S2.x0, H + 0.03, S2.z] as V3 : b.p)); this.t2.rotation.set(0, 0.3, b.r); this.t2.scale.set(0.21 * (1 + 0.12 * q2), 0.21 * (1 - 0.35 * q2), 0.21 * (1 + 0.12 * q2));
    if (f > FALL0) { const u = clamp01((f - FALL0) / 8); this.t2.position.x = S2.xl - 0.25 * u; this.t2.rotation.y = 0.3 + 0.8 * u; }
    this.plate.position.set(S1.x, f < K.brauchst - 6 ? T0P : -5, S1.z0); this.plate.rotation.set(0, 0, 0);
    const grab = f > K.groesser + 6, fallen = f > FALL0 + 4;
    if (!grab) { this.mug.position.set(0.5, H, -0.5); this.mug.rotation.set(0, 0.4, 0); }
    this.juice.position.y = -5; this.knife.position.y = -5; this.pop.position.y = -5; this.pop2.position.y = -5; this.rag.visible = false; this.smear.mesh.visible = false;
    this.lamp.position.y = 2.6; this.lamp.rotation.z = 0.03 * Math.sin(f / 19) + 0.25 * hit(f, BONK, 18, 0.25); this.motto.rotation.z = f > BONK ? -0.4 : 0; this.hand.rotation.z = -Math.floor(f / 15) * 0.21;
    this.curt.forEach((g, i) => { g.rotation.x = 0.04 * Math.sin(f / 14 + i); });
    if (grab && !fallen) { const k = GK, m: V3 = f < K.geht + 6 ? [GX - 0.5, 2.55, GZ + 0.25] : [GX - 0.08, 2.72 + 0.03 * Math.sin(f / 7), GZ + 0.3]; this.mug.position.set(...m); this.mug.rotation.set(f > K.geht + 6 && f < K.riese ? 0.0 : 0, 0.4, f > K.geht + 8 && f < K.riese ? -0.9 : 0); void k; }
    if (fallen) { const u = clamp01((f - FALL0 - 4) / 22); this.mug.position.set(GX - 0.2 - 1.1 * u, 2.7 + 1.2 * u - 2.6 * u * u * 1.4, GZ + 0.5 * u); this.mug.rotation.set(0, 0, 5 * u); if (u >= 1) this.mug.position.y = 0.02; }
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = tableFlight.cam(f).pos, H = h(f);
    // you: watch, look up, jump for the coffee, grow, sip, trip
    if (f < K.dann - 4) {
      const jumpy = f > K.kommst - 4 && f < K.kaffee + 4, y = jumpy ? 0.26 * Math.abs(Math.sin((f - K.kommst) / 4.5)) : 0, pos: V3 = f < K.drehung + 8 ? [1.3, y, -0.55] : [1.2, y, 0.0];
      const up = f > K.brauchst - 6, ex = f < S1.land ? "neutral" : f < K.brauchst ? "stern" : f < K.tisch2 ? "nervous" : f < K.drehung ? "shock" : f < K.kaffee ? "nervous" : "pained";
      const hands: [V3, V3] | null = jumpy ? [[pos[0] - 0.25, 1.75 + y, pos[2] + 0.05], [pos[0] + 0.12, 1.85 + y, pos[2] + 0.05]] : null;
      this.me.put(out, c, f, light, pos, { expr: ex, tilt: up && !jumpy ? -10 : 3 * Math.sin(f / 9), look: f < K.brauchst ? -0.6 : -0.3, facing: -1 }, hands ? hands[0] : null, hands ? hands[1] : null);
    } else if (f <= FALL0) {
      const k = kNow(f), pos: V3 = [GX, 0, GZ], grab = f > K.groesser + 6, sip = f > K.geht + 6 && f < K.riese;
      const hl: V3 = f < K.groesser ? [GX - 0.5 * k, 1.7 * k, GZ + 0.2] : [GX - 0.45 * k, 1.4 * k, GZ + 0.2], hr: V3 = grab ? (this.mug.position.toArray() as V3) : [GX + 0.5 * k, 1.75 * k, GZ + 0.2];
      this.me.put(out, c, f, light, pos, { expr: f < K.groesser + 4 ? "laugh" : sip ? "smile_closed" : f > K.riese ? "whistle" : "grin", tilt: 3 * Math.sin(f / 8), facing: -1, look: -0.2 }, hl, hr, undefined, undefined, k);
    } else {
      this.me.hide(); const th = fall(f), ex = f < BONK ? "shock" : "dazed";
      out.places.push({ ...personAt("giant", YOU, GX + 0.12 * clamp01((f - FALL0) / 6), GZ, { expr: ex, mode: "stand", noArms: true, tilt: 0, light, look: 0, facing: -1 }, you, 0, false, GK), roll: th });
      const hx = GX - HEADC * GK * Math.sin(th), hy = HEADC * GK * Math.cos(th);
      if (f >= BONK && f < BONK + 12) card(out, "bonk", 512, 320, bonk, X1 + 0.3, HIGH + 0.25, GZ + 0.6, 0.9 * Math.min(1, (f - BONK + 1) / 3));
      if (f >= BONK) for (let i = 0; i < 4; i++) { const a = (f - BONK) / 5 + i * 1.57; card(out, "star", 96, 96, star, hx + 0.42 * Math.cos(a), hy + 0.5 + 0.06 * Math.sin(a * 2), GZ + 0.42 * Math.sin(a), 0.14); }
      if (f >= BONK + 10) card(out, "plaster", 256, 128, plaster, hx - 0.05, hy + 0.3, GZ + 0.3, 0.34);
    }
    // the cat lives on the table top
    const cs = f > BONK - 2 || (f > K.tisch2 && f < K.hoch + 6) ? 2 : f > K.kaffee - 6 && f < K.dann ? 1 : 0, catX = f > K.kommst - 10 ? 0.3 : f > K.schafft - 10 ? 0.12 : -0.2;
    out.places.push({ key: "cat" + cs, x: catX, y: H - 0.01, z: -0.6, scale: 0.5, draw: drawCat(cs, light) });
    if (f > K.kaffee - 4 && f < K.dann) card(out, "slurp", 320, 200, (p) => { const g = p.g; g.fillStyle = "#fffaf0"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 8; g.beginPath(); g.ellipse(160, 90, 148, 66, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#1e1a2a"; g.textAlign = "center"; g.font = "900 58px 'Arial Black', Arial, sans-serif"; g.fillText("schlürf", 160, 110, 270); }, 0.3, H + 0.45, -0.3, 0.9);
    // signs and arrows
    if (f > S1.p1 - 2 && f < S1.land + 16) card(out, "half", 512, 512, arc(false), S1.x + 0.02, T0P * 0.5, -0.02, 0.62, false, Math.PI / 2);
    if (f > K.tisch - 8 && f < K.schafft - 6) card(out, "tape" + (H > 2.9 ? "3" : H > 0.8 ? "x" : "76"), 320, 160, label(H > 2.9 ? "3 m" : H > 0.8 ? Math.round(H * 100) + " cm" : "76 cm"), 0.96, H + 0.1, ZF + 0.06, 0.26 * (H > 1.5 ? 2.2 : 1));
    if (f > K.niedrig - 6 && f < K.brauchst + 10) card(out, "stamp", 512, 256, stamp, 0.86, 0.42, ZF + 0.25, 0.5 * Math.min(1, (f - K.niedrig + 6) / 3));
    if (f > S2.p1 - 2 && f < S2.land + 16) card(out, "full", 512, 512, arc(true), (X1 + S2.xl) / 2, HIGH * 0.5, S2.z + 0.1, 2.6);
    if (f >= S2.land && f < K.kommst) card(out, "tick", 256, 256, tick, S2.xl, 0.42, S2.z + 0.1, 0.4 * Math.min(1, (f - S2.land) / 4));
    for (const [x, z] of [[-0.72, -0.96], [0.66, -0.96], [-0.72, -0.28], [0.66, -0.28]]) contact(out, x + 0.03, 0, z + 0.03, 0.12);
    contact(out, 0, 0.002, -0.6, 1.3 * Math.max(0.3, 1 - (H - T0P) / 3));
    floorPool(out, 0.3, 0, -0.4, 2.6, "255,236,190", 0.28);
    return out;
  }
}
