// Shot 2, the breakfast: every phrase happens on the table. Butter is spread, the camera pulls out to "du sitzt beim
// Frühstück", the toaster pops, a yawn swings the hand into the plate on "stößt", the slice creeps over the edge, turns
// once in the air, lands on "Butter"; the sleeper swears, skids in on the knees and wipes. One flight, no cut.
// Room x -4..4, back wall z = -3; table x -0.78..0.78, z -1.02..-0.2, top at 0.76.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { Pen, Outfit, Expr, INK, bodyFront } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { LiveCanvas, RoomWorld, Stage, V3, blinkAt, card, clamp01, contact, ease, floorPool, glide, lerp3, personAt } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { Noodle, shoulder } from "../../lib/limbs";
import { flight } from "../../lib/flight";
import { drawCat } from "../whalefull/kitchen";
import { CUT, PSHOTS, TOTAL, W } from "./shots";
import { Crumbs, MT, Splash, makeToast } from "./toast";

const TOP = 0.765, EDGE = -0.2, PX = 0.4, HIT = W.stoesst + 1, OFF = W.natuerlich - 5, LAND = W.butter2 - 1, LZ = 0.14;
const S = (a: number, b: number, f: number) => glide((f - a) / (b - a));
const pulse = (f: number, at: number, k: number, w: number) => (f < at ? 0 : Math.exp(-(f - at) / k) * Math.sin((f - at) * w));

/** plate: knocked forward on the hit, creeps on until it hangs over the edge and tips a little */
const plateZ = (f: number) => -0.56 + 0.2 * ease.out((f - HIT) / 12) + 0.08 * S(HIT + 16, W.toast2 + 4, f);
const plateTip = (f: number) => 0.32 * S(W.teller + 6, W.toast2 + 6, f) + 0.07 * pulse(f, HIT, 9, 1.1) - 0.1 * S(OFF, OFF + 8, f) + 0.06 * pulse(f, OFF, 8, 0.9);
/** the slice: rides the plate, slides off it, tips over the edge, falls in a half turn */
const slice = (f: number): { p: V3; r: number } => {
  const z = plateZ(f), hop = 0.05 * Math.max(0, Math.sin(clamp01((f - HIT) / 9) * Math.PI)), sl = clamp01((f - W.toast2) / (W.kante + 3 - W.toast2)) ** 1.15 * 0.2, tip = plateTip(f);
  const ride: V3 = [PX, TOP + 0.036 + hop - Math.sin(tip) * sl * 0.9, z + sl];
  if (f < W.kante + 3) return { p: ride, r: tip };
  const h = (f - W.kante - 3) / (OFF - W.kante - 3), p0: V3 = [PX, TOP + 0.036 - Math.sin(0.32) * 0.18, -0.28 + 0.2];
  if (f < OFF) return { p: [PX, p0[1] - 0.03 * h * h, p0[2] + 0.035 * h], r: 0.32 + 0.54 * h * h + 0.05 * Math.sin(h * 12) * (1 - h) };
  const u = clamp01((f - OFF) / (LAND - OFF));
  return { p: [PX, p0[1] - 0.03 + (0.022 - p0[1] + 0.03) * u ** 1.65, p0[2] + 0.035 + (LZ - p0[2] - 0.035) * u], r: 0.86 + (Math.PI - 0.86) * u ** 0.9 };
};

const KN = 0.2, KS = 0.8; // where the kneeling sleeper ends up
export const kitchenFlight = flight([
  { f: CUT - 12, dur: 0, pos: [0.38, 1.16, 0.08], look: [PX, TOP + 0.02, -0.56], toPos: [0.36, 1.18, 0.12], fov: 38, blur: 4 },
  { f: W.stell + 8, dur: 20, pos: [0.22, 1.4, 1.62], look: [0.02, 1.06, -1.0], toPos: [-0.08, 1.36, 1.36], fov: 44, blur: 2.5 },
  { f: W.stoesst - 9, dur: 13, pos: [0.66, 1.24, 0.66], look: [0.3, 0.83, -0.66], toPos: [0.74, 1.08, 0.5], fov: 44, blur: 3 },
  { f: W.teller - 2, dur: 14, pos: [0.98, 0.96, 0.4], look: [0.36, 0.84, -0.4], toPos: [1.06, 0.88, 0.36], fov: 42, blur: 4 },
  { f: W.rutscht - 5, dur: 14, pos: [0.98, 0.9, 0.62], look: (f) => { const p = slice(f).p; return [p[0] - 0.02, p[1] + 0.02, p[2] - 0.04]; }, toPos: [0.84, 0.82, 0.68], fov: 38, blur: 5 },
  // worm's-eye view: the slice creeps out over the edge, right above the lens
  { f: W.ueber, dur: 13, pos: [0.64, 0.5, 0.66], look: (f) => { const p = slice(f).p; return [p[0] - 0.04, p[1] - 0.02, p[2] - 0.05]; }, toPos: [0.54, 0.45, 0.56], fov: 46, roll: -4, blur: 3 },
  { f: OFF - 1, dur: 9, pos: (f) => [0.66, Math.max(0.26, slice(f).p[1] + 0.12), 1.02], look: (f) => { const p = slice(f).p; return [p[0], Math.max(0.08, p[1] + 0.03), p[2]]; }, fov: 40, blur: 5 },
  { f: LAND + 1, dur: 9, pos: [0.52, 0.34, 0.96], look: [PX, 0.06, LZ], toPos: [0.5, 0.36, 0.86], fov: 40, blur: 4 },
  { f: W.meisten - 5, dur: 15, pos: [0.3, 0.86, 0.86], look: [0.09, 1.22, -1.1], toPos: [0.22, 0.88, 0.66], fov: 43, roll: 3, blur: 2.5 },
  { f: W.dann + 1, dur: 14, pos: [0.5, 0.92, 1.9], look: [0.45, 0.33, 0.08], toPos: [0.44, 0.8, 1.66], fov: 44, blur: 3 },
], TOTAL, [{ f: HIT, k: 0.6 }, { f: LAND, k: 1 }, { f: W.fluchen, k: 0.6 }]);

// ---------------- textures ----------------
const floorTex = () => ctex("tkFloor", 1024, 1024, (g, r) => {
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    g.fillStyle = (i + k) % 2 ? "#5f93a8" : "#f0e6d2"; g.fillRect(i * 256, k * 256, 256, 256);
    for (let n = 0; n < 7; n++) { g.strokeStyle = (i + k) % 2 ? "rgba(255,255,255,0.1)" : "rgba(150,120,90,0.13)"; g.lineWidth = 2 + r() * 4; const x = i * 256 + r() * 230, y = k * 256 + r() * 230; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22 + r() * 30, y + 8); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(i * 256 + 10, k * 256 + 10, 236, 8);
  }
  g.fillStyle = "#5a5560"; for (let i = 0; i < 4; i++) { g.fillRect(i * 256, 0, 6, 1024); g.fillRect(0, i * 256, 1024, 6); }
});
const tileTex = () => ctex("tkTile", 512, 512, (g, r) => {
  g.fillStyle = "#a8b8b4"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const l = r() * 12, X = x * 128 + (y % 2) * 64 + 3; g.fillStyle = `rgb(${236 + l},${236 + l},${224 + l})`; g.fillRect(X, y * 64 + 3, 122, 58); g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(X + 8, y * 64 + 9, 70, 5); g.fillStyle = "rgba(90,110,120,0.14)"; g.fillRect(X, y * 64 + 51, 122, 10); }
});
const clothTex = () => ctex("tkGing", 512, 512, (g) => {
  g.fillStyle = "#fdfaf2"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(62,116,190,0.42)"; for (let i = 0; i < 512; i += 128) { g.fillRect(i, 0, 64, 512); g.fillRect(0, i, 512, 64); }
});
const viewTex = () => ctex("tkView", 1024, 1024, (g, r) => {
  const s = g.createLinearGradient(0, 0, 0, 700); s.addColorStop(0, "#6fb6ee"); s.addColorStop(1, "#d9f1fb"); g.fillStyle = s; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#8cc48a"; g.beginPath(); g.moveTo(0, 690); g.bezierCurveTo(260, 560, 520, 700, 1024, 590); g.lineTo(1024, 1024); g.lineTo(0, 1024); g.fill();
  for (const [x, c, rf, w, h] of [[80, "#f4dcb0", "#c9503c", 210, 230], [380, "#e9b8a0", "#7a4a5c", 190, 280], [690, "#f6ecd2", "#3f6fa8", 230, 220]] as const) {
    const y = 820 - h; g.fillStyle = c; g.fillRect(x, y, w, 400); g.fillStyle = rf; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + w / 2, y - 110); g.lineTo(x + w + 24, y); g.fill(); g.lineWidth = 7; g.strokeStyle = "#3a2c3c"; g.strokeRect(x, y, w, 400); g.stroke();
    for (const dx of [0.2, 0.6]) { g.fillStyle = "#a9d8ee"; g.fillRect(x + w * dx, y + 50, 46, 58); g.lineWidth = 5; g.strokeRect(x + w * dx, y + 50, 46, 58); }
  }
  g.fillStyle = "#5fa85c"; for (let i = 0; i < 15; i++) { g.beginPath(); g.arc(i * 76, 930 + r() * 30, 70, 0, 7); g.fill(); }
});
const mottoTex = () => ctex("tkMotto", 640, 480, (g, r) => {
  g.fillStyle = "#fbf3e0"; g.fillRect(0, 0, 640, 480); g.textAlign = "center"; g.fillStyle = "#b5303a"; g.font = "bold 78px Georgia, serif"; g.fillText("Heute wird", 320, 165); g.fillText("ein guter Tag", 320, 265, 560);
  for (let i = 0; i < 7; i++) { const x = 90 + i * 77; g.fillStyle = ["#e0603c", "#3f78c8", "#e8a52c"][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 13 * Math.cos(k * 1.257), 375 + 13 * Math.sin(k * 1.257), 10, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.beginPath(); g.arc(x, 375, 7, 0, 7); g.fill(); } void r;
});
const boxTex = () => ctex("tkCereal", 512, 700, (g) => {
  g.fillStyle = "#e8552f"; g.fillRect(0, 0, 512, 700); g.fillStyle = "#ffd65a"; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, R = i % 2 ? 190 : 245; g.lineTo(256 + R * Math.cos(a), 430 + R * Math.sin(a)); } g.fill();
  g.fillStyle = "#fff"; g.strokeStyle = "#3a1c24"; g.lineWidth = 16; g.lineJoin = "round"; g.textAlign = "center"; g.font = "900 104px 'Arial Black', Arial, sans-serif"; g.strokeText("KRÜMEL", 256, 150, 460); g.fillText("KRÜMEL", 256, 150, 460);
  g.fillStyle = "#f7f3ea"; g.beginPath(); g.ellipse(256, 470, 150, 96, 0, 0, 3.1416); g.fill(); g.lineWidth = 9; g.stroke(); for (let i = 0; i < 12; i++) { g.strokeStyle = "#a8622a"; g.lineWidth = 12; g.beginPath(); g.arc(140 + (i % 6) * 46, 440 - Math.floor(i / 6) * 34 + (i % 2) * 10, 15, 0, 7); g.stroke(); }
});
const calTex = () => ctex("tkCal", 320, 400, (g) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 320, 400); g.fillStyle = "#d8433a"; g.fillRect(0, 0, 320, 100); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 52px Arial, sans-serif"; g.fillText("MONTAG", 160, 70); g.fillStyle = "#2a2436"; g.font = "900 190px 'Arial Black', Arial, sans-serif"; g.fillText("13", 160, 300); });

const YOU: Outfit = { jacket: "#d96a48", pants: "#4a5a8c", boots: "#f1ece0", skin: "#ffffff", hat: "hair", hairline: 0.25, hair: "#6e4630", buttons: "#fff0d0" };
/** bed hair: three loose tufts on top of the hair cap */
const you = (p: Pen, fo: Parameters<typeof bodyFront>[2]) => {
  const sit = fo.mode === "sit", y = sit ? 575 - 108 : 309 - 108, t = ((fo.tilt ?? 0) + (fo.headTilt ?? 0)) * (Math.PI / 180);
  p.rot = [t, 300, sit ? 900 : 640];
  for (const [x, a, l] of [[268, -0.5, 62], [304, 0.12, 78], [338, 0.75, 54]] as const) {
    const ex = x + Math.sin(a) * l, ey = y + 22 - Math.cos(a) * l; p.poly([[x - 17, y + 34], [x - 10 + (ex - x) * 0.5, y + 24 - l * 0.62], [ex, ey], [x + 13 + (ex - x) * 0.45, y + 20 - l * 0.4], [x + 19, y + 34]], "#6e4630", 9);
  }
  p.rot = null; bodyFront(p, YOU, fo);
};
/** comic swearing */
const swear = (p: Pen) => {
  const g = p.g, pts: [number, number][] = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283, k = i % 2 ? 0.8 : 1; pts.push([320 + 300 * k * Math.cos(a), 205 + 190 * k * Math.sin(a)]); }
  p.poly([[150, 310], [60, 452], [262, 350]], "#ffffff", 14); p.poly(pts, "#ffffff", 14); p.poly([[168, 300], [92, 420], [250, 336]], "#ffffff", 0);
  g.textAlign = "center"; g.font = "900 132px 'Arial Black', Arial, sans-serif"; g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK;
  for (const [c, x, y, col] of [["#", 165, 258, "#e0402f"], ["@", 282, 236, "#3f78c8"], ["%", 396, 264, "#e8a52c"], ["!", 486, 240, "#e0402f"]] as const) { g.strokeText(c, x, y); g.fillStyle = col; g.fillText(c, x, y); }
};
const puff = (p: Pen) => { const g = p.g, r = g.createRadialGradient(64, 64, 0, 64, 64, 62); r.addColorStop(0, "rgba(255,255,255,0.34)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); };
const bird = (up: boolean) => (p: Pen) => { p.stroke([[20, up ? 20 : 70], [64, 56], [108, up ? 20 : 70]], 10, "#3a3a5c"); };
const dash = (p: Pen) => { for (let i = 0; i < 3; i++) p.stroke([[20 + i * 12, 34 + i * 34], [220 - i * 36, 34 + i * 34]], 9, "#fffaf0"); };

export class KitchenWorld extends RoomWorld {
  grade: GradeParams = { ky: [0.035, 0.125, 0.295, 0.57, 0.83, 0.955, 1], sat: [0.98, 1.04, 1.0], tintS: [0.028, -0.006], tintM: [-0.004, 0.004], tintH: [-0.012, 0.006], vig: [0.26, 0.38] };
  poolLook = { strength: 0.3, radius: 0.66, shade: [0.6, 0.62, 0.9] as V3, warm: [1.04, 1.0, 0.95] as V3 };
  private toast = makeToast(0.21); private splash: Splash; private cr1: Crumbs; private cr2: Crumbs;
  private plate = new THREE.Group(); private knife = new THREE.Group(); private mug = new THREE.Group(); private pop = makeToast(0.15, false); private pop2 = makeToast(0.15, false);
  private lamp = new THREE.Group(); private motto = new THREE.Group(); private curt: THREE.Group[] = []; private hand!: THREE.Mesh; private rag: THREE.Mesh; private smear: LiveCanvas; private juice = new THREE.Group();
  private ar: Noodle; private al: Noodle;

  constructor() {
    super((_id, f) => kitchenFlight.cam(f), PSHOTS);
    this.ownLight = { lit: [1.5, 1.36, 1.14], shade: [0.46, 0.49, 0.76], lift: [0.03, 0.035, 0.08], charTint: [1, 1, 1], charShade: 1, charGrad: 0.03, sideTint: [0.94, 0.95, 1.03] };
    this.seedSun(2, -70, 46);
    const b = new Batch(), n = new Batch(), R = this.root, c = (k: string, hex: string) => lam("tk" + k, () => ({ color: hex }));
    const M = { floor: lam("tkFloorM", () => ({ map: floorTex() })), wall: c("Wall", "#8fc4bd"), tile: lam("tkTileM", () => ({ map: tileTex() })), cab: c("Cab", "#f0dfbd"), cabD: c("CabD", "#d9bf92"), wood: c("Wood", "#b87840"), woodD: c("WoodD", "#8a5228"), red: c("Red", "#d8503c"), redD: c("RedD", "#a83a30"),
      steel: c("Steel", "#bcc6cc"), dark: c("Dark", "#3c3a4c"), white: c("White", "#fbf7ee"), cloth: lam("tkClothM", () => ({ map: clothTex() })), cream: c("Cream", "#f6ecd4"), blue: c("Blue", "#3f78b8"), jam: c("Jam", "#b32a44"), green: c("Green", "#5fa85c"), terra: c("Terra", "#c8744a") };
    const bx = (m: THREE.Material, lo: V3, hi: V3, to = b) => to.add(boxGeo(V(...lo), V(...hi), 0, true), m);
    const cyl = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, r2 = r, to = b, seg = 22) => to.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y + h / 2, z), m);
    // shell: checkered floor, tiled lower wall, teal wall with a window hole
    n.add(quad(V(-3, 0, 2.6), V(3, 0, 2.6), V(3, 0, -3), V(-3, 0, -3), 5, 4.67), M.floor);
    const wall = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material) => n.add(quad(V(x0, y0, -3), V(x1, y0, -3), V(x1, y1, -3), V(x0, y1, -3), x1 * 1.6, y1 * 1.6, x0 * 1.6, y0 * 1.6), m);
    const [wx0, wx1, wy0, wy1] = [-0.98, 0.16, 1.22, 2.2];
    wall(-3, 3, 0, wy0, M.tile); wall(-3, wx0, wy0, 3.2, M.wall); wall(wx1, 3, wy0, 3.2, M.wall); wall(wx0, wx1, wy1, 3.2, M.wall);
    n.add(quad(V(-3, 0, 2.6), V(-3, 0, -3), V(-3, 3.2, -3), V(-3, 3.2, 2.6)), M.wall); n.add(quad(V(3, 0, -3), V(3, 0, 2.6), V(3, 3.2, 2.6), V(3, 3.2, -3)), M.wall);
    bx(M.wood, [-3, 1.2, -3], [wx0, 1.235, -2.96]); bx(M.wood, [wx1, 1.2, -3], [3, 1.235, -2.96]); bx(M.wood, [-3, 0, -3], [3, 0.1, -2.97]);
    // window
    const vw = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshBasicMaterial({ map: viewTex(), color: new THREE.Color(1.12, 1.1, 1.05) })); vw.position.set(-0.42, 1.8, -3.9); vw.layers.set(NOINK); R.add(vw);
    for (const [lo, hi] of [[[wx0 - 0.06, wy0 - 0.06, -3.02], [wx1 + 0.06, wy0, -2.84]], [[wx0 - 0.06, wy1, -3.02], [wx1 + 0.06, wy1 + 0.06, -2.94]], [[wx0 - 0.06, wy0, -3.02], [wx0, wy1, -2.94]], [[wx1, wy0, -3.02], [wx1 + 0.06, wy1, -2.94]], [[-0.43, wy0, -3.0], [-0.39, wy1, -2.96]], [[wx0, 1.74, -3.0], [wx1, 1.77, -2.97]]] as [V3, V3][]) bx(M.white, lo, hi);
    b.add(new THREE.CylinderGeometry(0.014, 0.014, 1.6, 10).rotateZ(Math.PI / 2).translate(-0.41, 2.33, -2.86), M.woodD);
    for (const s of [-1, 1]) { const G = new THREE.Group(), cb = new Batch(); for (let i = 0; i < 14; i++) { const X = (k: number) => k * 0.025, Z = (k: number) => 0.022 * Math.sin(k * 1.5); cb.add(quad(V(X(i), -1.02, Z(i)), V(X(i + 1), -1.02, Z(i + 1)), V(X(i + 1), 0, Z(i + 1)), V(X(i), 0, Z(i))), M.red); } cb.build(G); G.position.set(s < 0 ? wx0 - 0.1 : wx1 - 0.25, 2.32, -2.85); R.add(G); this.curt.push(G); }
    for (const [x, m] of [[-0.8, M.terra], [-0.16, M.terra]] as const) { cyl(m, x, wy0, -2.9, 0.045, 0.09, 0.06); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.add(new THREE.SphereGeometry(0.035, 10, 8).scale(1, 1.5, 1).translate(x + 0.04 * Math.cos(a), wy0 + 0.13 + 0.02 * (i % 3), -2.9 + 0.03 * Math.sin(a)), M.green); } }
    // counter, cupboards, stove with a kettle, fridge
    bx(M.cab, [-3, 0.1, -3], [0.95, 0.86, -2.42]); bx(M.wood, [-3, 0.86, -3], [0.98, 0.91, -2.36]);
    for (let i = 0; i < 7; i++) { const x = -2.9 + i * 0.55; bx(M.cabD, [x, 0.16, -2.43], [x + 0.49, 0.8, -2.405]); bx(M.cab, [x + 0.05, 0.21, -2.415], [x + 0.44, 0.75, -2.395]); b.add(new THREE.SphereGeometry(0.02, 10, 8).translate(x + 0.42, 0.66, -2.385), M.dark); }
    bx(M.steel, [0.3, 0.905, -2.92], [0.85, 0.925, -2.46]); cyl(M.dark, 0.44, 0.92, -2.68, 0.1, 0.014); cyl(M.red, 0.44, 0.935, -2.68, 0.1, 0.11, 0.075); b.add(new THREE.SphereGeometry(0.075, 16, 10).scale(1, 0.5, 1).translate(0.44, 1.045, -2.68), M.red); b.add(new THREE.SphereGeometry(0.018, 10, 8).translate(0.44, 1.095, -2.68), M.dark); b.add(new THREE.TorusGeometry(0.075, 0.011, 8, 18, Math.PI).translate(0.44, 1.07, -2.68), M.dark); b.add(new THREE.ConeGeometry(0.022, 0.1, 10).rotateZ(1).translate(0.335, 1.01, -2.68), M.red);
    bx(M.red, [1.06, 0.05, -2.98], [1.75, 1.86, -2.32]); bx(M.redD, [1.06, 1.24, -2.325], [1.75, 1.26, -2.305]); bx(M.steel, [1.12, 1.32, -2.32], [1.15, 1.62, -2.27]); bx(M.steel, [1.12, 0.8, -2.32], [1.15, 1.16, -2.27]);
    for (const [x, y, m] of [[1.4, 1.6, M.white], [1.55, 1.44, M.cream], [1.34, 1.02, M.white]] as const) { bx(m, [x - 0.07, y - 0.09, -2.318], [x + 0.07, y + 0.09, -2.31]); b.add(new THREE.SphereGeometry(0.014, 8, 6).translate(x, y + 0.075, -2.305), M.blue); }
    // left shelf with jars, right shelf with cups; calendar; clock
    for (const [y, x0, x1] of [[1.62, -2.2, -1.2], [1.98, -2.2, -1.2], [1.52, 0.3, 0.98]] as const) { bx(M.wood, [x0, y, -3], [x1, y + 0.03, -2.78]); for (let x = x0 + 0.09, i = 0; x < x1 - 0.05; x += 0.135, i++) { const h = 0.1 + 0.05 * ((i * 7) % 3) / 2; cyl([M.jam, M.cream, M.green, M.terra, M.blue][(i + Math.round(y * 10)) % 5], x, y + 0.03, -2.89, 0.045, h, 0.042); cyl(M.dark, x, y + 0.03 + h, -2.89, 0.045, 0.018); } }
    const pl = (t: THREE.Texture, w: number, h: number, p: V3, par: THREE.Object3D = R) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("tkPl" + t.uuid, () => ({ map: t }))); m.position.set(...p); m.receiveShadow = true; par.add(m); return m; };
    pl(calTex(), 0.22, 0.275, [-1.2, 1.46, -2.98]); const mb = new Batch(); mb.add(boxGeo(V(-0.22, -0.34, -0.015), V(0.22, 0, 0.012)), M.woodD); mb.build(this.motto); pl(mottoTex(), 0.39, 0.29, [0, -0.17, 0.016], this.motto); this.motto.position.set(0.6, 2.06, -2.96); R.add(this.motto);
    cyl(M.dark, 0, 0, 0, 0, 0); b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 30).rotateX(Math.PI / 2).translate(0.6, 2.38, -2.97), M.redD); b.add(new THREE.CylinderGeometry(0.135, 0.135, 0.045, 30).rotateX(Math.PI / 2).translate(0.6, 2.38, -2.965), M.white);
    this.hand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.006).translate(0, 0.045, 0), M.dark); this.hand.position.set(0.6, 2.38, -2.935); R.add(this.hand); bx(M.dark, [0.595, 2.38, -2.94], [0.605, 2.45, -2.935]);
    // table with a cloth, chair back, rug
    bx(M.wood, [-0.78, 0.71, -1.02], [0.78, 0.75, EDGE]); n.add(quad(V(-0.8, TOP - 0.008, EDGE + 0.012), V(0.8, TOP - 0.008, EDGE + 0.012), V(0.8, TOP - 0.008, -1.03), V(-0.8, TOP - 0.008, -1.03), 4, 2.1), M.cloth);
    for (let i = 0; i < 64; i++) { const x = (k: number) => -0.8 + k * 0.025, z = (k: number) => EDGE + 0.014 + 0.012 * Math.sin(k * 0.9), y = (k: number) => 0.53 + 0.014 * Math.sin(k * 0.9 + 1); n.add(quad(V(x(i), y(i), z(i) + 0.012), V(x(i + 1), y(i + 1), z(i + 1) + 0.012), V(x(i + 1), TOP - 0.008, EDGE + 0.012), V(x(i), TOP - 0.008, EDGE + 0.012), (i + 1) / 16, 1, i / 16, 0.4), M.cloth); }
    for (const [x, z] of [[-0.72, -0.96], [0.66, -0.96], [-0.72, -0.28], [0.66, -0.28]]) bx(M.woodD, [x, 0, z], [x + 0.06, 0.71, z + 0.06]);
    for (const x of [-0.36, 0.1]) bx(M.woodD, [x, 0, -1.5], [x + 0.045, 1.14, -1.455]); for (const y of [0.82, 0.96, 1.08]) bx(M.woodD, [-0.36, y, -1.49], [0.145, y + 0.06, -1.465]);
    // things on the table
    cyl(M.white, 0.06, TOP, -0.4, 0.046, 0.085, 0.046); cyl(M.jam, 0.06, TOP + 0.012, -0.4, 0.048, 0.06); cyl(M.red, 0.06, TOP + 0.085, -0.4, 0.05, 0.022);
    bx(M.white, [0.0, TOP, -0.78], [0.2, TOP + 0.014, -0.66]); bx(MT.butter() as THREE.Material, [0.03, TOP + 0.014, -0.755], [0.14, TOP + 0.06, -0.685]);
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.065), [M.red, M.red, M.red, M.red, lam("tkCerM", () => ({ map: boxTex() })), M.red]); cb.position.set(-0.62, TOP + 0.14, -0.4); cb.rotation.y = 0.35; cb.castShadow = true; R.add(cb);
    cyl(M.white, -0.36, TOP, -0.36, 0.028, 0.04, 0.034); b.add(new THREE.SphereGeometry(0.031, 16, 12).scale(1, 1.3, 1).translate(-0.36, TOP + 0.06, -0.36), M.terra);
    // toaster
    b.add(boxGeo(V(-0.64, TOP, -0.86), V(-0.36, TOP + 0.17, -0.7)), M.steel); bx(M.dark, [-0.61, TOP + 0.168, -0.825], [-0.39, TOP + 0.174, -0.8]); bx(M.dark, [-0.61, TOP + 0.168, -0.765], [-0.39, TOP + 0.174, -0.74]); bx(M.red, [-0.36, TOP + 0.08, -0.8], [-0.335, TOP + 0.105, -0.76]); bx(M.dark, [-0.65, TOP, -0.87], [-0.35, TOP + 0.02, -0.69]);
    for (const m of [this.pop, this.pop2]) R.add(m);
    // plate, mug, juice, knife
    const pb = new Batch(); pb.add(new THREE.LatheGeometry([[0, 0], [0.085, 0], [0.1, 0.006], [0.15, 0.022], [0.152, 0.027], [0.1, 0.013], [0, 0.011]].map(([x, y]) => new THREE.Vector2(x, y)), 40), lam("tkPlate", () => ({ color: "#ffffff", side: THREE.DoubleSide }))); pb.add(new THREE.TorusGeometry(0.135, 0.0045, 6, 40).rotateX(Math.PI / 2).translate(0, 0.0225, 0), M.blue); pb.build(this.plate); R.add(this.plate);
    const gb = new Batch(); gb.add(new THREE.CylinderGeometry(0.05, 0.044, 0.1, 22).translate(0, 0.05, 0), M.blue); gb.add(new THREE.TorusGeometry(0.03, 0.009, 8, 16).translate(-0.06, 0.05, 0), M.blue); gb.add(new THREE.CylinderGeometry(0.043, 0.043, 0.004, 20).translate(0, 0.099, 0), M.woodD); gb.build(this.mug); R.add(this.mug);
    const jb = new Batch(); jb.add(new THREE.CylinderGeometry(0.036, 0.03, 0.1, 20).translate(0, 0.05, 0), lam("tkJuice", () => ({ color: "#ff9d2e" }))); jb.add(new THREE.CylinderGeometry(0.039, 0.038, 0.03, 20).translate(0, 0.113, 0), M.white); jb.build(this.juice); this.juice.position.set(-0.2, TOP, -0.5); R.add(this.juice);
    const kb = new Batch(); kb.add(boxGeo(V(-0.012, 0, 0), V(0.012, 0.005, 0.12)), M.steel); kb.add(boxGeo(V(-0.011, -0.004, -0.1), V(0.011, 0.01, 0)), M.redD); kb.build(this.knife); R.add(this.knife);
    // pendant lamp
    const lb = new Batch(); lb.add(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 8).translate(0, -0.6, 0), M.dark); lb.add(new THREE.CylinderGeometry(0.04, 0.2, 0.14, 26, 1, true).translate(0, -1.22, 0), lam("tkShade", () => ({ color: "#d8503c", side: THREE.DoubleSide }))); lb.build(this.lamp); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 1.1) })); bl.position.y = -1.25; this.lamp.add(bl); this.lamp.position.set(-0.3, 3.2, -0.75); R.add(this.lamp);
    addLamp(R, [-0.3, 1.5, -0.75], { power: 0.7, reach: 2.2, bulb: 0, halo: 0.3 }); addLamp(R, [-0.4, 1.8, -2.5], { power: 1.4, reach: 2.4, bulb: 0, halo: 0, color: "#fff2d0" });
    // sun shafts from the window
    for (const [x, w] of [[-0.75, 0.3], [-0.2, 0.34]] as const) { const g = new THREE.PlaneGeometry(w, 1.3), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#fff0c4", transparent: true, opacity: 0.085, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x + 0.1, 1.5, -2.3); m.rotation.set(-0.95, 0, 0.12, "YXZ"); m.layers.set(NOINK); m.renderOrder = 3; R.add(m); }
    this.rag = new THREE.Mesh(new THREE.SphereGeometry(0.085, 22, 14), c("Rag", "#4f86c9")); this.rag.castShadow = true; R.add(this.rag);
    this.smear = new LiveCanvas(R, 900, 600, 0.75, 0.5, [0.42, 0.012, 0.3]); this.smear.mesh.rotation.x = -Math.PI / 2;
    R.add(this.toast); this.splash = new Splash(R, 0.21, 8); this.cr1 = new Crumbs(R, 24, 3, 0.004); this.cr2 = new Crumbs(R, 26, 7, 0.0045);
    this.ar = new Noodle(R, "#6e2c22", 0.028); this.al = new Noodle(R, "#6e2c22", 0.028);
    n.build(R, false); b.build(R);
  }

  private ragAt(f: number): V3 { const u = f - W.wischen; return [0.5 + 0.17 * Math.sin(u / 2.3), 0.035, 0.36 + 0.05 * Math.cos(u / 1.15)]; }

  protected tick(_id: number, f: number) {
    const t = slice(f), q = f >= LAND ? Math.exp(-(f - LAND) / 3) : 0;
    this.toast.position.set(t.p[0], t.p[1] + (f >= LAND ? 0.04 * Math.max(0, Math.sin((f - LAND) / 2.4)) * Math.exp(-(f - LAND) / 4) : 0), t.p[2]); this.toast.rotation.set(t.r, 0.12 + 0.25 * S(HIT, HIT + 12, f), 0); this.toast.scale.set(0.21 * (1 + 0.12 * q), 0.21 * (1 - 0.35 * q), 0.21 * (1 + 0.12 * q));
    this.splash.set(f - LAND, [PX, 0.004, LZ]); this.cr1.set(f - HIT, [PX, TOP + 0.05, plateZ(HIT)], TOP, 1); this.cr2.set(f - LAND, [PX, 0.04, LZ], 0.0);
    this.plate.position.set(PX, TOP + 0.02 * Math.abs(pulse(f, HIT, 7, 1.2)), plateZ(f)); this.plate.rotation.set(plateTip(f), 0, 0.05 * pulse(f, HIT, 8, 1.4));
    this.mug.position.set(-0.1, TOP + 0.012 * Math.abs(pulse(f, HIT, 6, 1.5)), -0.64); this.mug.rotation.z = 0.12 * pulse(f, HIT, 8, 1.2); this.juice.rotation.z = 0.1 * pulse(f, HIT, 9, 1.0);
    for (const [m, z, d] of [[this.pop, -0.812, 0], [this.pop2, -0.752, 2]] as const) { const u = (f - W.fruehstueck - d) / 18, y = u < 0 ? 0 : u < 1 ? 0.3 * 4 * u * (1 - u) + 0.05 * u : 0.05; m.position.set(-0.5, TOP + 0.11 + y, z); m.rotation.set(Math.PI / 2, 0, u > 0 && u < 1 ? 0.25 * Math.sin(u * 6.28) : 0); }
    this.lamp.rotation.z = 0.03 * Math.sin(f / 19) + 0.14 * pulse(f, HIT, 26, 0.2); this.motto.rotation.z = f < LAND ? 0 : -0.36 * (1 - Math.exp(-(f - LAND) / 8) * Math.cos((f - LAND) * 0.5));
    this.curt.forEach((g, i) => { g.rotation.x = 0.04 * Math.sin(f / 14 + i); g.rotation.z = 0.025 * Math.sin(f / 17 + i * 2); }); this.hand.rotation.z = -Math.floor(f / 15) * 0.21;
    // knife: spreads, then is laid down
    const st = Math.sin((f - CUT) / 2.6), k = S(W.du - 3, W.du + 8, f); this.knife.position.set(...lerp3([PX + 0.015 + 0.045 * st, TOP + 0.072, -0.62], [0.24, TOP, -0.52], k)); this.knife.rotation.set(0.1 * (1 - k), -0.9 - 0.25 * st * (1 - k), 0.5 * (1 - k), "YXZ");
    // rag and smear
    const wiping = f >= W.dann + 5; this.rag.visible = wiping; const r = this.ragAt(f); this.rag.position.set(...r); this.rag.scale.set(1.1 + 0.16 * Math.sin(f / 2.3), 0.5, 0.85); this.smear.mesh.visible = wiping;
    this.smear.redraw("s" + Math.max(0, f - W.wischen + 3), (g) => { const n = f - W.wischen + 3; if (n < 2) return; g.lineCap = g.lineJoin = "round"; for (const [w, c] of [[84, "rgba(255,214,70,0.5)"], [52, "#ffd94e"], [14, "#fff0a4"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n * 3; i++) { const p = this.ragAt(W.wischen - 3 + i / 3), x = ((p[0] - 0.42) / 0.75 + 0.5) * 900, y = ((p[2] - 0.3) / 0.5 + 0.5) * 600; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } });
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = new THREE.Vector3(...kitchenFlight.cam(f).pos), swap = W.dann + 6, floor = f >= swap;
    const kx = floor ? KN - 0.9 * (1 - ease.out((f - swap) / 10)) : -0.08, duck = S(W.dann + 1, swap, f), lean = f > OFF - 6 && f < W.meisten ? 1 : 0;
    const at: V3 = floor ? [kx, 0, -0.04] : [-0.08 + 0.1 * S(HIT, HIT + 12, f), -0.2 - 1.2 * duck + (f > W.fluchen - 2 ? 0.035 * Math.abs(Math.sin((f - W.fluchen) / 1.9)) : 0), -1.2];
    const yawn = f >= W.fruehstueck + 4 && f < HIT - 2, ex: Expr = floor ? (f < W.wischen + 8 ? "pained" : "stern") : f < W.du ? "smile" : yawn ? "relief_open" : f < HIT - 1 ? "smile_closed" : f < W.meisten ? "shock" : f < W.fluchen - 3 ? "stern" : "pained";
    const tilt = floor ? 7 + 5 * Math.sin((f - W.wischen) / 2.3) : yawn ? -5 : f < HIT ? 2 * Math.sin(f / 16) : f < W.meisten ? 8 * S(HIT + 4, HIT + 16, f) : 3 * Math.sin(f / 2);
    out.places.push(personAt(floor ? "youK" : "you", YOU, at[0], at[2], { expr: ex, mode: floor ? "sit" : "stand", noArms: true, tilt: Math.round(tilt * 2) / 2, light, look: f < W.du ? 0.5 : f < HIT - 8 ? -0.2 : f < W.meisten || floor ? 0.8 : 0, facing: f < HIT - 10 ? 0 : 1, blink: ex === "shock" ? 0 : blinkAt(f, 21), seed: 5 }, (p, o) => you(p, o), at[1], false, floor ? KS : 1));
    const base: V3 = floor ? [at[0], -0.578 * KS, at[2]] : at, sc = floor ? KS : 1, sl = shoulder(base, c, -1, sc, tilt), sr = shoulder(base, c, 1, sc, tilt);
    const kn = this.knife.position, hk: V3 = [kn.x + 0.07 * (1 - S(W.du, W.du + 8, f)), kn.y + 0.035, kn.z - 0.06], up: V3 = [0.44, 1.64, -1.1], hitP: V3 = [PX + 0.01, TOP + 0.045, plateZ(HIT) - 0.19], thru: V3 = [PX + 0.02, TOP + 0.05, -0.56], mouth: V3 = [at[0] + 0.37, 1.08, -1.14], tp = this.toast.position;
    let hr: V3, hl: V3, br: V3 = [0.1, -0.08, 0.02];
    if (f < W.du + 8) hr = hk;
    else if (f < HIT - 7) hr = lerp3(hk, up, S(W.fruehstueck - 2, W.fruehstueck + 9, f));
    else if (f < HIT + 5) hr = f < HIT ? lerp3(up, hitP, clamp01((f - HIT + 7) / 7) ** 1.6) : lerp3(hitP, thru, ease.out((f - HIT) / 5));
    else if (f < W.rutscht) hr = lerp3(thru, mouth, S(HIT + 7, HIT + 18, f));
    else if (f < W.meisten - 4) { hr = lerp3(mouth, [PX - 0.03, Math.max(0.62, tp.y + 0.1), Math.max(-0.2, tp.z - 0.1)], S(W.kante + 2, OFF + 5, f)); br = [0.04, 0.16, 0]; }
    else if (!floor) { hr = [0.34 + 0.02 * Math.sin(f), 1.3 + 0.07 * Math.sin(f / 1.5), -1.0]; br = [0.12, -0.1, 0]; }
    else { const r = this.ragAt(f); hr = [r[0], r[1] + 0.05, r[2] - 0.03]; br = [0.06, 0.1, 0]; }
    if (!floor) hr = [hr[0], hr[1] - 1.2 * duck, hr[2]];
    this.ar.set(sr, hr, br);
    if (f < W.fruehstueck - 2) hl = [-0.17, TOP + 0.06, -0.66];
    else if (f < HIT + 8) hl = lerp3([-0.17, TOP + 0.06, -0.66], [-0.52, 1.5, -1.12], S(W.fruehstueck - 1, W.fruehstueck + 10, f));
    else if (f < W.meisten - 4) hl = lerp3([-0.52, 1.5, -1.12], [at[0] - 0.3, 1.08, -1.14], S(HIT + 8, HIT + 18, f));
    else if (!floor) hl = [-0.42, 1.34 + 0.07 * Math.sin(f / 1.5 + 2), -1.0];
    else hl = [at[0] - 0.16, 0.045, 0.2];
    if (!floor) hl = [hl[0], hl[1] - 1.2 * duck, hl[2]];
    this.al.set(sl, hl, [-0.09, floor ? 0.04 : -0.1, 0.02]);
    if (floor) contact(out, at[0], 0, at[2] + 0.02, 0.8);
    // cat: asleep on the counter, jolted awake by the hit; down on the floor for the butter at the end
    const cs = f < HIT ? 0 : f > LAND - 2 && f < LAND + 22 ? 2 : 1, jump = f > LAND ? 0.1 * Math.max(0, Math.sin((f - LAND) / 4)) * Math.exp(-(f - LAND) / 10) : 0;
    if (!floor) out.places.push({ key: "cat" + cs, x: 0.72, y: 0.92 + jump, z: -2.56, scale: 0.5, draw: drawCat(cs, light) });
    else { const u = ease.out((f - swap - 2) / 12); out.places.push({ key: "catf", x: 1.2 - 0.5 * u, y: 0.05 * Math.abs(Math.sin(u * 9)) * (1 - u), z: -0.06, scale: 0.46, mirror: true, draw: drawCat(1, light) }); contact(out, 1.2 - 0.5 * u, 0, -0.04, 0.32); }
    // steam, bird, swearing, skid lines, shadows
    for (let i = 0; i < 4; i++) { const u = ((f / 46 + i / 4) % 1), m = this.mug.position; card(out, "puff", 128, 128, puff, m.x + 0.025 * Math.sin(u * 7 + i), m.y + 0.13 + 0.2 * u, m.z, 0.06 + 0.1 * u, true); const k = ((f / 40 + i / 4) % 1); card(out, "puff", 128, 128, puff, 0.31 - 0.09 * k, 1.06 + 0.24 * k, -2.66, 0.08 + 0.15 * k, true); if (f < HIT) card(out, "puff", 128, 128, puff, PX + 0.03 * Math.sin(u * 6 + i), TOP + 0.08 + 0.14 * u, -0.56, 0.05 + 0.07 * u, true); }
    const bu = (f - W.stell) / 70; if (bu > 0 && bu < 1) card(out, "bird" + (Math.floor(f / 4) % 2), 128, 96, bird(Math.floor(f / 4) % 2 === 0), -1.3 + 1.9 * bu, 2.0 + 0.08 * Math.sin(bu * 8), -3.5, 0.14);
    if (f >= W.fluchen - 1 && f < W.dann + 4) { const u = f - W.fluchen + 1, k = ease.back(u / 6) * (f > W.dann ? 1 - (f - W.dann) / 4 : 1); card(out, "swear", 640, 470, swear, 0.27, 1.68 + 0.01 * Math.sin(f), -0.98, 0.46 * Math.max(0.05, k), false, 0.04 * Math.sin(f / 1.4)); }
    if (f >= HIT && f < HIT + 5) card(out, "dash", 240, 140, dash, PX - 0.02, TOP + 0.14, plateZ(f) - 0.1, 0.2, false, 0.9);
    if (floor && f < swap + 8) card(out, "dash", 240, 140, dash, at[0] - 0.34, 0.3, 0.05, 0.36);
    if (f > W.kante && f < LAND + 2) contact(out, PX, 0.002, LZ, 0.12 + 0.2 * clamp01((f - OFF) / 30)); contact(out, PX, TOP - 0.003, Math.min(plateZ(f), -0.33), 0.36); contact(out, -0.1, TOP - 0.003, -0.64, 0.16);
    floorPool(out, -0.5, 0, 0.3, 1.9, "255,236,190", 0.3);
    return out;
  }
}
