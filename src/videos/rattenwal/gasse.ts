// The street in Hanoi, used by three flights:
//  hook    "Er schneidet einer lebenden Ratte den Schwanz ab. Und dann lässt er sie wieder laufen." The catcher sits on a
//          low stool, a rat in one hand, scissors in the other: snip on "ab", the tail drops into his basket, he sets the
//          rat down and it runs off on "laufen".
//  strasse "Doch dann sieht er sie: eine Ratte ohne Schwanz ... Dann zehn. Dann hunderte." The official steps out,
//          pleased; one tailless rat crosses, then ten, then a flood.
//  pest    "Ein paar Jahre später ist die Pest in der Stadt." Night, empty, a yellow quarantine flag, a doctor with a
//          lantern far away, one tailless rat in the middle looking into the lens.
// Street x -1.8..1.8 along z (+4 .. -30), houses on both sides, facades facing the street.
import { beam, Dust } from "../../lib/atmos";
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, type Kit } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import { NOINK, type InkOptions } from "../pigeon/ink";
import { bodyFront, lastHands, type FrontOpts, type Pen } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { RoomWorld, Stage, V3, card, clamp01, contact, floorPool, personAt, camOf, dofOf, blinkAt, type ShotCam } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { Puppet, S, hit } from "./wpuppet";
import { A, END, PSHOTS, at, CUT_FRAMES } from "./shots";
import { drawRat, drawTail, DECO } from "./cast";
import { CATCHER, DOCTOR, OFFICIAL, rat, rnd, rsDraw, runPh } from "./cast";
import { BLOOM, DAY, GRADE_NIGHT, GRADE_OUT, INK, NIGHT, POOL_OUT, ph, sackGeo, tailGeo, wireGeo } from "./look";

export type GasseMode = "hook" | "strasse" | "pest";
const K = {
  schwanz: at("Schwanz"), ab: at("ab"), und: at("Und"), laesst: at("lässt"), laufen: at("laufen"),
  sieht: at("sieht"), sie: at("sie", 3), eine: at("eine", 2), ohne: at("ohne"), zehn: at("zehn"), hunderte: at("hunderte"),
  paar: at("paar"), pest: at("Pest", 2),
};
const C: V3 = [0.15, 0, -0.5], SNIP = K.ab + 1, DOWN = K.laesst + 2, GO = K.laufen - 2;
/** the hook rat: in the hand, set down, running off */
const hookRat = (f: number): { p: V3; run: boolean } => {
  const hand: V3 = [C[0] - 0.3, 0.46 + 0.01 * Math.sin(f / 5), C[2] + 0.32], ground: V3 = [C[0] - 0.36, 0.0, C[2] + 0.5];
  if (f < DOWN) return { p: hand, run: false };
  if (f < GO) { const u = S(DOWN, DOWN + 10, f); return { p: [hand[0] + (ground[0] - hand[0]) * u, hand[1] + (ground[1] - hand[1]) * u, hand[2] + (ground[2] - hand[2]) * u], run: false }; }
  const d = f - GO; return { p: [ground[0] + 0.16 * d, 0, ground[2] + 0.05 * d], run: true };
};
/** the official in the street flight */
const offAt = (f: number): V3 => { const u = S(A.strasse - 16, K.sieht, f); return [-1.5 + 1.0 * u, 0, -3.2 + 2.0 * u]; };
/** the flood: n rats running toward the camera from the depth of the street */
const FLOOD = 110;
const floodRat = (i: number, f: number): V3 | null => {
  const t0 = K.hunderte - 18 + Math.floor(rnd(i, 1) * 14), d = f - t0; if (d < 0) return null;
  const x = -1.6 + 3.2 * rnd(i, 2), z = -14 + 0.11 * d * (1.4 + rnd(i, 3)) * 3; if (z > 3.5) return null; return [x + 0.1 * Math.sin(d / 3 + i), 0, z];
};
const TEN: [number, number, number][] = Array.from({ length: 10 }, (_, i) => [-0.9 + 0.55 * rnd(i, 7) + (i % 2) * 0.3, -2.4 + 3.0 * rnd(i, 8), Math.floor(rnd(i, 9) * 10)]);

// ---------------- whale cameras (2026-12-21): shot 1 "Er schneidet ... ab.", shot 2 "Und dann lässt er sie wieder laufen." ----------------
const HC: Record<number, ShotCam> = {
  1: { keys: [
      { f: 0, pos: [C[0] + 0.1, 1.45, C[2] + 3.4], look: [C[0] - 0.05, 1.32, C[2]], fov: 40 },
      { f: 4, dur: K.schwanz - 10, pos: [C[0] - 0.05, 1.42, C[2] + 2.5], look: [C[0] - 0.15, 1.32, C[2]], fov: 40 },
      { f: K.schwanz - 4, dur: 8, pos: [C[0] - 0.25, 1.38, C[2] + 1.45], look: [C[0] - 0.3, 1.3, C[2]], fov: 40 },
    ], creep: 0.0012, punch: [K.ab], kicks: [SNIP], cInf: [6, 7, 9] },
  2: { keys: [
      { f: PSHOTS[1].a, pos: [C[0] + 0.7, 0.5, C[2] + 2.9], look: [C[0] - 0.1, 0.85, C[2]], fov: 46 },
      { f: GO - 2, dur: 14, pos: [C[0] + 1.0, 0.4, C[2] + 2.6], look: [C[0] + 0.7, 0.35, C[2] + 0.8], fov: 48 },
    ], creep: 0.001, kicks: [GO], cInf: [5, 6] },
};
export const hookCam = camOf(HC, PSHOTS), hookDof = dofOf(HC);
/** the catcher, standing: the rat dangles from his left hand, the scissors in his right, both drawn into his card */
const catcherDraw = (o: { wr: number; tail: boolean; shut: boolean; held: boolean; scis: boolean }) => (p: Pen, fo: FrontOpts) => {
  bodyFront(p, CATCHER, { ...fo, deco: DECO.catcher });
  const g = p.g, [L, Rh] = [lastHands[0], lastHands[1]]; if (!L || !Rh) return;
  p.rot = null;
  if (o.held) {
    // the rat, held by the scruff, dangling and wriggling
    g.save(); g.translate(L[0] - 18, L[1] + 6); g.rotate(-1.5 + 0.1 * Math.sin(o.wr * 1.6)); g.scale(0.55, 0.55); g.translate(-452, -122);
    drawRat({ tail: o.tail, dir: 1 })(p); g.restore();
  }
  if (o.scis) {
    // the scissors: two blades with ring handles, snapping shut on "ab"
    const a = o.shut ? 0.04 : 0.32;
    g.save(); g.translate(Rh[0], Rh[1]); g.rotate(-2.6); g.lineCap = "round";
    for (const s2 of [-1, 1]) { g.save(); g.rotate(s2 * a); g.strokeStyle = "#1e1a2a"; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 0); g.lineTo(130, 0); g.stroke(); g.strokeStyle = "#c8d0d8"; g.lineWidth = 8; g.stroke();
      g.lineWidth = 9; g.strokeStyle = "#1e1a2a"; g.fillStyle = "rgba(0,0,0,0)"; g.beginPath(); g.ellipse(-26, s2 * 12, 18, 13, 0, 0, 7); g.stroke(); g.strokeStyle = "#d8503c"; g.lineWidth = 5; g.stroke(); g.restore(); }
    g.restore();
  }
};
export const hookFlight = flight([
  { f: -12, dur: 0, pos: [C[0] - 0.1, 1.3, C[2] + 2.3], look: [C[0] - 0.15, 0.85, C[2] + 0.1], toPos: [C[0] - 0.12, 1.25, C[2] + 2.0], fov: 44, blur: 3 },
  { f: K.schwanz - 8, dur: 12, pos: [C[0] - 0.05, 1.05, C[2] + 1.45], look: [C[0] - 0.22, 0.6, C[2] + 0.3], toPos: [C[0] - 0.06, 1.02, C[2] + 1.3], fov: 40, blur: 5 },
  { f: K.und - 3, dur: 12, pos: [C[0] + 0.55, 1.05, C[2] + 2.0], look: [C[0] - 0.1, 0.72, C[2]], toPos: [C[0] + 0.5, 1.02, C[2] + 1.85], fov: 46, blur: 3 },
  { f: GO - 4, dur: 10, pos: (f) => { const r = hookRat(f).p; return [r[0] + 0.35, 0.3, r[2] + 1.15]; }, look: (f) => { const r = hookRat(f).p; return [r[0] + 0.15, 0.12, r[2]]; }, fov: 46, roll: -4, blur: 4 },
], A.quer + 14, [], CUT_FRAMES);
export const strasseFlight = flight([
  { f: A.strasse - 14, dur: 0, pos: [0.9, 1.45, 2.6], look: [-0.9, 1.1, -2.4], toPos: [0.7, 1.45, 2.2], fov: 48, blur: 2 },
  { f: K.sie - 4, dur: 10, pos: (f) => { const o = offAt(f); return [o[0] + 0.55, 1.45, o[2] + 1.7]; }, look: (f) => { const o = offAt(f); return [o[0], 1.2, o[2]]; }, fov: 44, blur: 3 },
  { f: K.eine - 3, dur: 9, pos: [0.25, 0.22, 1.25], look: [-0.2, 0.12, 0.1], toPos: [0.35, 0.2, 1.15], fov: 44, blur: 5 },
  { f: K.zehn - 4, dur: 10, pos: [0.9, 0.55, 2.6], look: [-0.3, 0.3, -1.0], toPos: [1.0, 0.5, 2.4], fov: 50, blur: 3 },
  { f: K.hunderte - 6, dur: 12, pos: [0.4, 2.3, 3.6], look: [-0.3, 0.5, -3.2], toPos: [0.45, 2.5, 3.9], fov: 52, roll: 4, blur: 2 },
], A.farm + 14, [{ f: K.hunderte, k: 0.6 }], CUT_FRAMES);
const REST: V3 = [0.05, 0, 0.7];
export const pestFlight = flight([
  { f: A.pest - 14, dur: 0, pos: [0.4, 2.5, 5.2], look: [0, 0.9, -6], toPos: [0.38, 2.2, 4.4], fov: 48, blur: 2 },
  { f: K.pest - 8, dur: 16, pos: [0.42, 0.36, 1.75], look: [REST[0], 0.2, REST[2]], toPos: [0.36, 0.32, 1.55], fov: 38, blur: 5 },
], END + 14, [], CUT_FRAMES);

// ---------------- textures ----------------
const ground = (night: boolean) => ctex("gsDirt" + (night ? "N" : ""), 1024, 1024, (g, r) => {
  g.fillStyle = "#d6ae6c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.55 ? `rgba(80,60,40,${0.06 + r() * 0.1})` : `rgba(230,210,170,${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 16, 2 + r() * 8, r() * 3, 0, 7); g.fill(); }
  for (const x of [300, 380, 650, 730]) { g.strokeStyle = "rgba(60,45,30,0.16)"; g.lineWidth = 22; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, 340, x - 20, 680, x, 1024); g.stroke(); }
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, s = 3 + r() * 7; g.fillStyle = "#7a6a58"; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(255,240,210,0.3)"; g.beginPath(); g.ellipse(x - 1, y - 1, s * 0.5, s * 0.3, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 5; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = night ? "rgba(40,60,110,0.55)" : "rgba(120,140,160,0.45)"; g.beginPath(); g.ellipse(x, y, 40 + r() * 60, 16 + r() * 22, r(), 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.ellipse(x - 10, y - 4, 20, 6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = ["#7a6a2a", "#8a5a2a", "#5a6a2a"][i % 3]; g.save(); g.translate(r() * 1024, r() * 1024); g.rotate(r() * 6); g.beginPath(); g.ellipse(0, 0, 7, 3, 0, 0, 7); g.fill(); g.restore(); }
});
/** a Hanoi tube house front, 3.3 m wide: open shop on the ground floor, shuttered French windows and a parapet above */
const HOUSE_H = [5.6, 6.4, 7.0];
const houseT = (k: number, wall: string, shutter: string, closed: boolean, hm: number) => ctex(`gsHouse${k}${closed ? "c" : ""}`, 512, Math.round(512 * hm / 3.3), (g, r) => {
  const W = 512, H = Math.round(512 * hm / 3.3), m = (v: number) => (v * W) / 3.3, Y = (y: number) => H - m(y);
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const lt = r() < 0.45; g.fillStyle = lt ? `rgba(255,245,220,${0.04 + r() * 0.06})` : `rgba(70,50,30,${0.04 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 80, 14 + r() * 60, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { const x = r() * W, l = m(0.6 + r() * 2.2); const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, "rgba(60,50,40,0.22)"); gr.addColorStop(1, "rgba(60,50,40,0)"); g.fillStyle = gr; g.fillRect(x, 0, 6 + r() * 14, l); }
  const mo = g.createLinearGradient(0, Y(0.9), 0, H); mo.addColorStop(0, "rgba(60,70,40,0)"); mo.addColorStop(1, "rgba(50,60,35,0.45)"); g.fillStyle = mo; g.fillRect(0, Y(0.9), W, m(0.9));
  for (let i = 0; i < 6; i++) { const x = r() * W, y = r() * H * 0.8; g.fillStyle = "rgba(200,180,150,0.5)"; g.beginPath(); g.ellipse(x, y, 10 + r() * 24, 6 + r() * 14, r() * 3, 0, 7); g.fill(); g.fillStyle = "rgba(120,90,70,0.35)"; g.beginPath(); g.ellipse(x + 3, y + 2, 6 + r() * 12, 4 + r() * 8, 0, 0, 7); g.fill(); }
  // ground floor: the open shop (or folding doors at night)
  const sx0 = m(0.45), sx1 = m(2.85), sy = Y(2.3);
  if (closed) { for (let i = 0; i < 8; i++) { const x = sx0 + ((sx1 - sx0) * i) / 8; g.fillStyle = shutter; g.fillRect(x + 2, sy, (sx1 - sx0) / 8 - 4, H - sy); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x + 2, sy, 4, H - sy); } }
  else {
    const ig = g.createLinearGradient(0, sy, 0, H); ig.addColorStop(0, "#3a2a22"); ig.addColorStop(0.5, "#6a4a32"); ig.addColorStop(1, "#7a5a3e"); g.fillStyle = ig; g.fillRect(sx0, sy, sx1 - sx0, H - sy);
    const lg = g.createRadialGradient((sx0 + sx1) / 2, sy + m(0.7), 10, (sx0 + sx1) / 2, sy + m(0.7), m(1.4)); lg.addColorStop(0, "rgba(255,200,120,0.45)"); lg.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = lg; g.fillRect(sx0, sy, sx1 - sx0, H - sy);
    for (let s = 0; s < 3; s++) { const y = sy + m(0.6 + s * 0.6); g.fillStyle = "#4a3222"; g.fillRect(sx0 + 8, y, sx1 - sx0 - 16, 7); for (let i = 0; i < 14; i++) { g.fillStyle = ["#c8904a", "#8aa06a", "#b8583e", "#d8c07a", "#6a8aa8", "#e2d6b4"][Math.floor(r() * 6)]; const w = 10 + r() * 18, h = 14 + r() * 26; g.fillRect(sx0 + 14 + r() * (sx1 - sx0 - 40), y - h, w, h); } }
    const gl = g.createLinearGradient(0, sy, 0, H); gl.addColorStop(0, "rgba(0,0,0,0.45)"); gl.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gl; g.fillRect(sx0, sy, sx1 - sx0, m(0.5));
    for (const x of [sx0 - 4, sx1 - m(0.35) + 4]) { g.fillStyle = shutter; g.fillRect(x, sy, m(0.35), H - sy); g.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 1; i < 4; i++) g.fillRect(x + (m(0.35) * i) / 4, sy, 2, H - sy); }
  }
  g.strokeStyle = "rgba(40,30,30,0.55)"; g.lineWidth = 5; g.strokeRect(sx0, sy, sx1 - sx0, H - sy);
  // cornice
  g.fillStyle = "rgba(255,245,225,0.35)"; g.fillRect(0, Y(2.75), W, m(0.12)); g.fillStyle = "rgba(50,40,30,0.35)"; g.fillRect(0, Y(2.63), W, m(0.05));
  // upper floor(s): two tall French windows with louvred shutters
  for (let fl = 0; fl < Math.floor((hm - 2.9) / 2.2); fl++) for (const cx of [0.95, 2.35]) {
    const x0 = m(cx - 0.36), x1 = m(cx + 0.36), y0 = Y(3.0 + fl * 2.2 + 1.7), y1 = Y(3.0 + fl * 2.2);
    g.fillStyle = "rgba(255,245,225,0.45)"; g.fillRect(x0 - 10, y0 - 12, x1 - x0 + 20, 12); g.fillStyle = "#2a2228"; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const open = !closed && r() < 0.6, sw = (x1 - x0) / 2;
    for (const [sxx, w] of open ? [[x0 - sw * 0.9, sw * 0.9], [x1, sw * 0.9]] : [[x0, sw], [x0 + sw, sw]]) { g.fillStyle = shutter; g.fillRect(sxx, y0, w, y1 - y0); g.fillStyle = "rgba(0,0,0,0.28)"; for (let y = y0 + 8; y < y1 - 4; y += 9) g.fillRect(sxx + 4, y, w - 8, 3); g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 3; g.strokeRect(sxx, y0, w, y1 - y0); }
  }
  // parapet
  g.fillStyle = "rgba(255,245,225,0.35)"; g.fillRect(0, m(0.1), W, m(0.1)); for (let x = m(0.3); x < W - m(0.2); x += m(0.45)) { g.fillStyle = "rgba(60,50,40,0.3)"; g.fillRect(x, m(0.22), m(0.18), m(0.3)); }
});
const SHOPS = ["PHỐ HÀNG BẠC", "THUỐC BẮC", "TẠP HÓA", "PHARMACIE", "HÀNG NÓN", "CAFÉ", "VẢI LỤA", "GẠO"];
const shopSign = (k: number) => ctex(`gsSign${k}`, 512, 128, (g, r) => { const bg = ["#2e3a32", "#5a2a24", "#2a3040", "#5a4228"][k % 4]; g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#b89a5a"; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = "#e2c98a"; g.textAlign = "center"; g.font = "bold 58px Georgia, serif"; g.fillText(SHOPS[k % SHOPS.length], 256, 84, 470); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 512, r() * 128, 6, 3); } });
const awningT = (k: number) => ctex(`gsAwn${k}`, 256, 64, (g, r) => { const cs = [["#8a3a2e", "#d8c8a0"], ["#3e5a44", "#d8c8a0"], ["#3e4a62", "#c8a85a"], ["#a8763a", "#e2d6b4"]][k % 4]; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 2]; g.fillRect(i * 32, 0, 32, 64); } for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(40,30,20,${r() * 0.1})`; g.fillRect(r() * 256, r() * 64, 3, 3); } g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 54, 256, 10); });
const clothT = (k: number) => ctex(`gsCloth${k}`, 64, 96, (g) => { g.fillStyle = ["#d8cfb8", "#6a7a9a", "#a8503e", "#c8b070", "#5a7a5a", "#e6e0d0"][k % 6]; g.fillRect(0, 0, 64, 96); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0, 64, 8); g.fillRect(28, 8, 2, 88); });
const quarantine = () => ctex("gsQuar", 512, 160, (g) => { g.fillStyle = "#e0c24a"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#2a2230"; g.lineWidth = 10; g.strokeRect(6, 6, 500, 148); g.fillStyle = "#2a2230"; g.textAlign = "center"; g.font = "bold 64px Georgia, serif"; g.fillText("QUARANTAINE", 256, 104, 480); });
const dust = (k: number) => (p: Pen) => { const g = p.g; g.fillStyle = "rgba(210,190,150,0.55)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(40 + i * 40, 90 - k * 20 + (i % 2) * 14, 16 + k * 10, 0, 7); g.fill(); } };
const lantern = (p: Pen) => { const g = p.g, r = g.createRadialGradient(128, 128, 10, 128, 128, 126); r.addColorStop(0, "rgba(255,200,120,0.8)"); r.addColorStop(0.35, "rgba(255,180,90,0.3)"); r.addColorStop(1, "rgba(255,180,80,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); };

export class GasseWorld extends RoomWorld {
  grade: GradeParams;
  ink: InkOptions = INK; bloom = BLOOM;
  poolLook = POOL_OUT;
  private catcher: Puppet; private off: Puppet; private basket = new THREE.Group(); private sc = new THREE.Group(); private bl: THREE.Group[] = []; private tail = new THREE.Group(); private flagM: THREE.Mesh | null = null;
  private motes: Dust;
  constructor(private mode: GasseMode, kit: Kit) {
    super((id, f) => (mode === "hook" ? hookCam(id, f) : (mode === "strasse" ? strasseFlight : pestFlight).cam(f)), PSHOTS);
    const night = mode === "pest";
    this.grade = night ? GRADE_NIGHT : GRADE_OUT;
    if (night) this.ownLight = NIGHT;
    this.addSkyDome({ showSun: false, clouds: !night, fogNear: night ? 6 : 10, fogFar: night ? 26 : 40 });
    const id = mode === "hook" ? 1 : mode === "strasse" ? 5 : 8; this.seedSun(id, night ? 50 : 70, night ? 40 : 34);
    const b = new Batch(), R = this.root, c = (k: string, hex: string, o: THREE.MeshLambertMaterialParameters = {}) => lam("gs" + k, () => ({ color: hex, ...o }));
    const bx = (m: THREE.Material, lo: V3, hi: V3) => b.add(boxGeo(V(...lo), V(...hi)), m);
    const cyl = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, r2 = r, seg = 14) => b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y + h / 2, z), m);
    const M = { wood: c("Wood", "#5a3a26"), woodL: c("WoodL", "#8a6440"), iron: c("Iron", "#262a2c"), bamboo: c("Bamboo", "#b8985a"), wicker: c("Wicker", "#b89458", { side: THREE.DoubleSide }), terra: c("Terra", "#9a5a3e"), jar: c("Jar", "#5a4a3a"), jarG: c("JarG", "#4a5a4a"),
      leaf: c("Leaf", "#4a6a3a"), leafD: c("LeafD", "#34502e"), leafL: c("LeafL", "#6a8a44"), bark: c("Bark", "#4a3a2e"), orange: c("Orange", "#c8783a"), green: c("GreenF", "#7a9a4a"), yellow: c("Yel", "#c8a84a"), red: c("RedF", "#9a3a30"), rice: c("Rice", "#d8ccaa"), sack: c("Sack", "#a88a5a"),
      lan: c("Lan" + (night ? "N" : ""), "#b0402e", night ? { emissive: "#c0481e" } : {}), cap: c("Cap", "#2a2228"), glass: lam("gsGlass" + (night ? "N" : ""), () => ({ color: "#e8d8a8", emissive: night ? "#c08a3a" : "#000000" })), metal: c("Metal", "#8a9298"), stool: c("Stool", "#7a5232"), kerb: c("Kerb", "#8a8070") };
    // ground and kerbs
    b.add(quad(V(-6, 0, 6), V(6, 0, 6), V(6, 0, -34), V(-6, 0, -34), 3, 20), lam("gsGround" + (night ? "N" : ""), () => ({ map: ground(night) })));
    bx(M.kerb, [-1.95, 0, -34], [-1.8, 0.1, 6]); bx(M.kerb, [1.8, 0, -34], [1.95, 0.1, 6]);
    const WALLS = [["#e0b050", "#3e6a4a"], ["#7eb0a0", "#e2d6b4"], ["#d88a64", "#3e5272"], ["#e6d2a0", "#4a7a48"], ["#d4a040", "#3e5a72"], ["#a8b48a", "#8a3a2e"]];
    let k = 0;
    const balc: { x: number; z: number; side: number }[] = [];
    for (const side of [-1, 1]) for (let z = 5; z > -32; z -= 3.4) {
      const v = k % 3, hm = HOUSE_H[v], cl = WALLS[k % WALLS.length], x0 = side < 0 ? -5 : 1.95, x1 = side < 0 ? -1.95 : 5, fx = side < 0 ? -1.95 : 1.95, key = (k % 6) * 3 + v;
      b.add(boxGeo(V(x0, 0, z - 3.3), V(x1, hm, z)), lam(`gsH${key}${night ? "c" : ""}`, () => ({ map: houseT(key, cl[0], cl[1], night, hm) })));
      bx(c("Roof", "#7a4436"), [x0 - 0.05, hm, z - 3.35], [x1 + 0.05, hm + 0.12, z + 0.05]);
      // balcony with an iron railing and pots
      const bz0 = z - 2.9, bz1 = z - 0.4, bo = fx + side * -0.55;
      bx(c("Balc", "#cfc2a2"), [Math.min(fx, bo), 2.85, bz0], [Math.max(fx, bo), 2.95, bz1]);
      for (let zz = bz0; zz <= bz1 + 0.01; zz += 0.16) bx(M.iron, [bo - 0.01, 2.95, zz - 0.01], [bo + 0.01, 3.55, zz + 0.01]);
      bx(M.iron, [bo - 0.02, 3.53, bz0], [bo + 0.02, 3.57, bz1]); bx(M.iron, [bo - 0.015, 3.22, bz0], [bo + 0.015, 3.25, bz1]);
      for (let i = 0; i < 3; i++) if (rnd(k, 40 + i) < 0.7) { const pz = bz0 + 0.3 + i * 0.85, px = fx + side * -0.25; ph(b, kit, "planter_pot_clay", px, 2.95, pz, { h: 0.2 }, k + i); b.add(new THREE.IcosahedronGeometry(0.16 + 0.06 * rnd(k, 50 + i), 1).translate(px, 3.24, pz), rnd(k, 60 + i) < 0.5 ? M.leaf : M.leafL); }
      balc.push({ x: bo, z: (bz0 + bz1) / 2, side });
      // shop sign over the door
      b.add(boxGeo(V(fx + side * -0.04, 2.5, z - 2.9), V(fx + side * -0.1, 2.82, z - 0.4)), lam(`gsSignM${k % 8}`, () => ({ map: shopSign(k % 8) })));
      // canvas awning, sagging a little
      const aw = new THREE.PlaneGeometry(2.6, 1.0, 6, 3); const ap = aw.attributes.position as THREE.BufferAttribute; for (let i = 0; i < ap.count; i++) { const u = ap.getX(i) / 1.3, v2 = ap.getY(i); ap.setZ(i, 0.05 * (1 - u * u) * (0.5 - v2)); } aw.computeVertexNormals();
      aw.rotateX(-Math.PI / 2 + 0.38).rotateY(side < 0 ? -Math.PI / 2 : Math.PI / 2).translate(fx + side * -0.45, 2.28, z - 1.65);
      if (!night || k % 2) b.add(aw, lam(`gsAw${k % 4}`, () => ({ map: awningT(k % 4), side: THREE.DoubleSide })));
      // goods in front of the shop
      if (!night) {
        const gx = fx + side * -0.32, t = k % 4;
        if (t === 0) for (let i = 0; i < 3; i++) { const gz = z - 0.8 - i * 0.7, bb = ph(b, kit, i % 2 ? "wicker_basket_02" : "wicker_basket_01", gx, 0, gz, { w: 0.46 }, k + i), top = bb ? bb.max.y - 0.06 : 0.2;
          if (i === 1) ph(b, kit, "bananas", gx, top - 0.04, gz, { w: 0.3 }, k); else for (let j = 0; j < 7; j++) b.add(new THREE.SphereGeometry(0.055, 10, 8).translate(gx + 0.11 * Math.cos(j * 0.9), top + 0.03 * (j % 2), gz + 0.11 * Math.sin(j * 0.9)), [M.orange, M.green, M.yellow][(i + j) % 3]); }
        else if (t === 1) { const J = ["ceramic_vase_03", "ceramic_pot", "jug_01", "ceramic_vase_02", "brass_pot_01"] as const; for (let i = 0; i < 5; i++) ph(b, kit, J[(i + k) % 5], gx + 0.05 * (i % 2), 0, z - 0.6 - i * 0.48, { h: [0.55, 0.42, 0.34, 0.5, 0.3][(i + k) % 5] }, i * 1.7); }
        else if (t === 2) { for (let i = 0; i < 3; i++) b.add(sackGeo(0.9).translate(gx + 0.08 * (i % 2), 0, z - 0.8 - i * 0.48), M.sack); b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14).translate(gx, 0.38, z - 0.8), M.rice);
          const cr = ph(b, kit, "wooden_crate_01", gx, 0, z - 2.3, { w: 0.5 }, 0.1 * side); if (cr) ph(b, kit, "wooden_bowl_01", gx, cr.max.y, z - 2.3, { w: 0.3 }); }
        else { for (let i = 0; i < 6; i++) b.add(new THREE.ConeGeometry(0.2, 0.08, 18).translate(gx + side * 0.04, 1.2 + 0.12 * (i % 3), z - 0.9 - 0.35 * Math.floor(i / 3) - 0.1 * (i % 3)), c("Hat", "#d8c48a"));
          const tb = ph(b, kit, "wooden_table_02", gx, 0, z - 1.8, { h: 0.55 }, Math.PI / 2); if (tb) ph(b, kit, "tea_set_01", gx, tb.max.y, z - 1.8, { w: 0.3 }, k); ph(b, kit, "chinese_stool", gx - side * 0.55, 0, z - 1.8, { h: 0.32 }, k); }
        if (k % 3 === 1) { const cr = ph(b, kit, "wooden_crate_02", fx + side * -0.3, 0, z - 3.05, { w: 0.45 }, 0.3); if (cr) ph(b, kit, "wooden_crate_01", fx + side * -0.3, cr.max.y, z - 3.05, { w: 0.4 }, -0.2); }
      }
      k++;
    }
    if (!night) for (const [x, z, n, ry] of [[-1.55, 1.4, "wooden_bucket_02", 0.4], [1.6, -1.2, "planter_pot_clay", 1], [1.55, -0.6, "potted_plant_02", 0.3], [-1.6, -5.6, "wooden_bucket_01", 2]] as const)
      ph(b, kit, n, x, 0, z, n === "potted_plant_02" ? { h: 1.0 } : n === "planter_pot_clay" ? { h: 0.35 } : { w: 0.36 }, ry);
    // laundry lines and wires across the street
    for (let i = 0; i < balc.length / 2; i += 2) {
      const a = balc[i], o = balc[i + balc.length / 2]; if (!o) continue;
      b.add(wireGeo(V(a.x, 3.5, a.z), V(o.x, 3.5, o.z + 0.4), 0.35, 0.006), M.iron);
      if (i % 4 === 0 && !night) for (let j = 1; j < 6; j++) { const t = j / 6, x = a.x + (o.x - a.x) * t, y = 3.5 - 0.35 * 4 * t * (1 - t), zz = a.z + 0.4 * t, cl = new THREE.PlaneGeometry(0.26, 0.38, 1, 3); cl.rotateY(Math.PI / 2 * 0.1).translate(x, y - 0.2, zz); b.add(cl, lam(`gsCl${(i + j) % 6}`, () => ({ map: clothT((i + j) % 6), side: THREE.DoubleSide }))); }
    }
    for (const z of [2.5, -4.5, -12, -19]) { b.add(wireGeo(V(-1.95, 5.0, z), V(1.95, 5.2, z - 1.2), 0.5, 0.01), M.iron); b.add(wireGeo(V(-1.95, 4.7, z - 0.6), V(1.95, 4.8, z - 0.2), 0.4, 0.008), M.iron); }
    // lantern strings
    for (const z of [-2.2, -9, -16]) { b.add(wireGeo(V(-1.95, 3.3, z), V(1.95, 3.3, z), 0.3, 0.005), M.iron); for (let i = 1; i < 6; i++) { const t = i / 6, x = -1.95 + 3.9 * t, y = 3.3 - 0.3 * 4 * t * (1 - t) - 0.2; b.add(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 1.3, 1).translate(x, y, z), M.lan); cyl(M.cap, x, y + 0.11, z, 0.05, 0.04); cyl(M.cap, x, y - 0.15, z, 0.04, 0.03); } }
    // French lamp posts
    for (const [x, z] of [[-1.65, 0.6], [1.65, -6.5], [-1.65, -13.5]] as const) {
      cyl(M.iron, x, 0, z, 0.06, 0.25, 0.08); cyl(M.iron, x, 0.25, z, 0.035, 2.75, 0.03); bx(M.iron, [x - 0.02, 2.95, z - 0.02], [x - Math.sign(x) * 0.4, 2.99, z + 0.02]);
      const lx = x - Math.sign(x) * 0.4; bx(M.glass, [lx - 0.09, 2.62, z - 0.09], [lx + 0.09, 2.92, z + 0.09]); b.add(new THREE.ConeGeometry(0.14, 0.12, 4).rotateY(Math.PI / 4).translate(lx, 2.98, z), M.iron);
      if (night) addLamp(R, [lx, 2.75, z], { power: 2.6, reach: 6, bulb: 0.05, halo: 0.6, color: "#ffb860" });
      // polish: the lamp's cone of light down to the street at night
      if (night) beam(R, [lx, 2.62, z], [lx, 0.0, z], 0.1, 1.15, [1.0, 0.7, 0.38], 0.9, { stripes: 3, seed: z });
    }
    // polish: haze in the depth of the street, dust (day) or moths' dust (night) in the air, film grain
    this.motes = new Dust(R, [0, 0, 0], [0, 0, 0], 0, [1, 1, 1], 0, 0);
    this.atmos = night ? { haze: [0.07, 0.09, 0.19], near: 3, far: 18, max: 0.35, grain: 0.035 } : { haze: [0.66, 0.7, 0.78], near: 5, far: 26, max: 0.3, grain: 0.025 };
    // the big tree at the front left, hanging over the street
    cyl(M.bark, -1.75, 0, 2.6, 0.26, 3.4, 0.16, 12); for (const [dx, dy, dz, r0] of [[0.3, 4.0, 2.4, 1.0], [0.9, 3.7, 1.8, 0.8], [-0.2, 4.3, 3.0, 0.9], [1.3, 4.1, 2.8, 0.7], [0.5, 4.6, 1.6, 0.8]] as const) b.add(new THREE.IcosahedronGeometry(r0, 1).translate(-1.75 + dx, dy, dz), r0 > 0.85 ? M.leafD : M.leaf);
    for (let i = 0; i < 5; i++) b.add(new THREE.CylinderGeometry(0.01, 0.01, 1.0 + 0.6 * rnd(i, 70), 4).translate(-1.4 + 0.4 * i, 3.2, 2.0 + 0.2 * (i % 2)), M.bark);
    // a parked rickshaw
    if (mode !== "hook") { const rx = 1.25, rz = -3.6; for (const dz of [-0.33, 0.33]) { b.add(new THREE.TorusGeometry(0.32, 0.02, 6, 24).rotateY(Math.PI / 2).translate(rx, 0.32, rz + dz), M.iron); for (let s = 0; s < 6; s++) b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.62, 4).rotateX((s * Math.PI) / 6).translate(rx, 0.32, rz + dz), M.iron); }
      bx(c("Rick", "#3a2a2a"), [rx - 0.3, 0.45, rz - 0.3], [rx + 0.2, 0.62, rz + 0.3]); bx(c("Rick", "#3a2a2a"), [rx + 0.1, 0.62, rz - 0.3], [rx + 0.2, 1.05, rz + 0.3]); b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.6, 12, 1, true, 0, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(rx + 0.15, 1.0, rz), c("Hood", "#2e3a32", { side: THREE.DoubleSide }));
      for (const dz of [-0.26, 0.26]) bx(M.woodL, [rx - 1.5, 0.48, rz + dz - 0.015], [rx - 0.3, 0.51, rz + dz + 0.015]); }
    // scraps, leaves and straw
    const scrap = lam("gsScrap", () => ({ map: ctex("gsScrapT", 64, 48, (g) => { g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 64, 48); g.fillStyle = "rgba(60,50,40,0.4)"; for (let y = 10; y < 44; y += 9) g.fillRect(6, y, 40, 3); }), side: THREE.DoubleSide }));
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.075), scrap); m.rotation.set(-Math.PI / 2, 0, rnd(i, 81) * 6); m.position.set(-1.7 + 3.4 * rnd(i, 82), 0.004, 4 - 16 * rnd(i, 83)); m.layers.set(NOINK); R.add(m); }
    if (mode === "hook") {
      // the catcher's kit: bamboo traps, a sack, a long pole
      const trap = (x: number, y: number, z: number, ry: number) => { const t = new THREE.BoxGeometry(0.42, 0.2, 0.2); for (let i = 0; i < 8; i++) b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 4).translate(-0.2 + i * 0.057, 0, 0.1).rotateY(ry).translate(x, y + 0.1, z), M.bamboo); for (let i = 0; i < 8; i++) b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 4).translate(-0.2 + i * 0.057, 0, -0.1).rotateY(ry).translate(x, y + 0.1, z), M.bamboo); for (const yy of [0, 0.2]) for (const zz of [-0.1, 0.1]) b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.44, 5).rotateZ(Math.PI / 2).translate(0, yy, zz).rotateY(ry).translate(x, y, z), M.bamboo); b.add(new THREE.PlaneGeometry(0.42, 0.2).rotateX(-Math.PI / 2).rotateY(ry).translate(x, y + 0.005, z), M.wicker); t.dispose(); };
      trap(C[0] - 0.75, 0, C[2] + 0.1, 0.3); trap(C[0] - 0.8, 0.21, C[2] + 0.05, 0.1); trap(C[0] - 0.95, 0, C[2] - 0.35, -0.4);
      b.add(sackGeo(1.0).translate(C[0] + 0.75, 0, C[2] - 0.25), M.sack);
      b.add(new THREE.CylinderGeometry(0.015, 0.015, 2.4, 6).rotateZ(0.35).translate(C[0] + 1.0, 1.1, C[2] - 0.6), M.bamboo);
      const bk = new Batch(); ph(bk, kit, "wicker_basket_01", 0, 0, 0, { w: 0.44 }, 0.5);
      for (let i = 0; i < 6; i++) bk.add(tailGeo(0.2, 300 + i, 0.3, 0.01).translate(0.05 * Math.cos(i), 0.12, 0.05 * Math.sin(i)), c("Pink", "#e88a96")); bk.build(this.basket);
      this.basket.position.set(C[0] + 0.48, 0, C[2] + 0.22); R.add(this.basket);
      // scissors: two blades with ring handles, opening around a pivot
      for (const s of [-1, 1]) { const g = new THREE.Group(), sb = new Batch(); sb.add(new THREE.BoxGeometry(0.15, 0.006, 0.018).translate(-0.075, 0, 0.005 * s), M.metal); sb.add(new THREE.TorusGeometry(0.024, 0.007, 6, 14).translate(0.04, 0, 0.012 * s), c("Handle", "#8a3a2e")); sb.add(new THREE.BoxGeometry(0.03, 0.006, 0.01).translate(0.015, 0, 0.008 * s), M.metal); sb.build(g); this.sc.add(g); this.bl.push(g); }
      this.sc.rotation.set(Math.PI / 2, 0, 0.2); R.add(this.sc);
      const tb = new Batch(); tb.add(tailGeo(0.3, 91, 0.2, 0.011), c("Pink", "#e88a96")); tb.build(this.tail); this.tail.visible = false; R.add(this.tail);
    }
    if (night) {
      // quarantine: the yellow flag waving over a bamboo barrier, a board, overturned baskets
      cyl(M.iron, -1.7, 0, -3.2, 0.02, 2.9); this.flagM = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42, 10, 1), lam("gsFlagM", () => ({ color: "#d8b83a", side: THREE.DoubleSide }))); this.flagM.position.set(-1.38, 2.65, -3.2); R.add(this.flagM);
      for (const z of [-5.0]) { for (const x of [-1.6, 1.6]) bx(M.bamboo, [x - 0.03, 0, z - 0.03], [x + 0.03, 1.0, z + 0.03]); for (const y of [0.45, 0.9]) b.add(new THREE.CylinderGeometry(0.025, 0.025, 3.3, 6).rotateZ(Math.PI / 2 + (y > 0.5 ? 0.06 : -0.04)).translate(0, y, z), M.bamboo); bx(lam("gsQuarM", () => ({ map: quarantine() })), [-0.45, 0.55, z + 0.03], [0.45, 0.83, z + 0.05]); }
      for (const [x, z, r0] of [[0.9, -1.2, 0.5], [-0.8, -2.4, 2.4], [1.2, 1.8, 1.0]] as const) b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.2, 16, 1, true).rotateZ(Math.PI / 2.2).rotateY(r0).translate(x, 0.12, z), M.wicker);
      for (let i = 0; i < 3; i++) b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(0.8 + 0.12 * i, 0.04, -1.0 + 0.1 * i), M.orange);
    }
    b.build(R);
    this.catcher = new Puppet(R, "catcher", CATCHER, 11, 1, "#2a2230", rsDraw(CATCHER, "catcher"), 0.62, true); this.off = new Puppet(R, "official", OFFICIAL, 23, 1, "#2a2230", rsDraw(OFFICIAL, "official"), 0.62, true);
  }
  protected tick(_id: number, f: number) {
    this.motes.tick(f);
    if (this.flagM) { const p = this.flagM.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.3; p.setZ(i, 0.05 * x * Math.sin(f / 5 - x * 9)); } p.needsUpdate = true; this.flagM.geometry.computeVertexNormals(); }
    if (this.mode === "hook") {
      const sc: V3 = [C[0] - 0.08, 0.5, C[2] + 0.4], shut = f >= SNIP - 2 && f < SNIP + 6;
      this.sc.visible = false; this.tail.visible = false;
    }
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, cam = (this.mode === "hook" ? hookFlight : this.mode === "strasse" ? strasseFlight : pestFlight).cam(f).pos;
    if (this.mode === "hook") this.hook(out, cam, f, light);
    else if (this.mode === "strasse") this.street(out, cam, f, light);
    else this.night(out, cam, f, light);
    if (this.mode !== "pest") floorPool(out, 0, 0, -1, 4, "255,230,190", 0.12);
    return out;
  }
  private hook(out: Stage, _cam: V3, f: number, light: number) {
    const held = f < DOWN, wr = Math.floor(f / 3) % 4, shut = f >= SNIP - 2 && f < SNIP + 6 ? 1 : 0;
    const expr = f < SNIP ? "stern" : f < GO ? "grin" : "smile_closed";
    const fo: FrontOpts = { expr, mode: "stand", arms: held ? ["lift", "cross"] : f < DOWN + 8 ? ["hang", "cross"] : ["hip", "hip"], light, look: held ? -0.45 : 0.35,
      blink: blinkAt(f, 11), seed: 11, headTilt: Math.round(4 * hit(f, SNIP, 4, 1.2)) };
    out.places.push(personAt(`catcherW|${held ? 1 : 0}|${f < SNIP ? 1 : 0}|${shut}|${wr}|${f < DOWN + 8 ? 1 : 0}`, CATCHER, C[0], C[2], fo, catcherDraw({ wr, tail: f < SNIP, shut: !!shut, held, scis: f < DOWN + 8 })));
    // the cut tail falls into the basket
    if (f >= SNIP && f < SNIP + 12) { const u = (f - SNIP) / 12; card(out, "tailFall", 512, 128, drawTail, C[0] - 0.55 + 0.9 * u, Math.max(0.25, 0.95 - 0.7 * u * u), C[2] + 0.2, 0.32, false, 0.6 + 2 * u); }
    if (!held) {
      const run = f >= GO, d = Math.max(0, f - GO), x = C[0] - 0.4 + 0.16 * d, z = C[2] + 0.45 + 0.05 * d, ph = run ? runPh(f, 2) : 0;
      rat(out, x, 0, z, 0.46, { tail: false, run: ph, dir: 1, look: !run });
      if (run) card(out, `dust${ph % 2}`, 256, 128, dust(ph % 2), x - 0.25, 0.06, z, 0.3);
      contact(out, x, 0, z, 0.3);
    }
    contact(out, C[0], 0, C[2], 0.7);
  }
  private street(out: Stage, cam: V3, f: number, light: number) {
    const o = offAt(f), scared = f >= K.hunderte - 2, saw = f >= K.sie;
    const ex = scared ? "shock" : f >= K.zehn ? "nervous" : saw ? "neutral" : "smile_closed";
    this.off.put(out, cam, f, light, [o[0], 0.15 * clamp01((f - K.hunderte) / 6), o[2]], { expr: ex, facing: saw ? 1 : 0, look: saw ? 0.6 : 0, tilt: scared ? 8 * Math.sin(f / 2) : f < K.sieht ? 3 * Math.sin(f / 5) : 0, mode: f < K.sieht ? "stroll" : "stand", phase: f / 8 },
      scared ? [o[0] - 0.35, 1.75, o[2] + 0.1] : f < K.sieht ? null : [o[0] - 0.1, 1.05, o[2] + 0.12], scared ? [o[0] + 0.35, 1.75, o[2] + 0.1] : f < K.sieht ? null : [o[0] + 0.1, 1.05, o[2] + 0.12]);
    // one rat without a tail crosses close to the camera
    if (f >= K.eine - 6) { const d = f - (K.eine - 6), x = -1.2 + 0.03 * d; if (x < 2.2) { rat(out, x, 0, 0.1, 0.42, { tail: false, run: runPh(f, 2), dir: 1 }); contact(out, x, 0, 0.1, 0.28); } }
    if (f >= K.zehn - 4) for (const [x0, z, s] of TEN) { const d = f - (K.zehn - 4) - s, x = x0 - 1.4 + 0.05 * d; if (d >= 0 && x < 2.4) rat(out, x, 0, z, 0.38, { tail: false, run: runPh(f + s, 2), dir: 1 }); }
    for (let i = 0; i < FLOOD; i++) { const p = floodRat(i, f); if (p) rat(out, p[0], 0, p[2], 0.38, { tail: false, run: runPh(f + i, 2), dir: i % 2 ? 1 : -1 }); }
  }
  private night(out: Stage, cam: V3, f: number, light: number) {
    const dz = -9 + 0.02 * (f - A.pest);
    out.places.push(personAt("doctor", DOCTOR, 0.6, dz, { expr: "stern", mode: "stroll", phase: f / 9, light, facing: -1, look: -0.3 }, rsDraw(DOCTOR)));
    card(out, "lanternGlow", 256, 256, lantern, 0.25, 1.0, dz + 0.1, 0.7, true);
    rat(out, REST[0], 0, REST[2], 0.42, { tail: false, look: f > K.pest - 4, dir: -1 }); contact(out, REST[0], 0, REST[2], 0.3);
  }
}
