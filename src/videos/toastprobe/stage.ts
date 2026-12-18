// Shot 1, the award night: frame 0 is already mid-handover. The golden toast goes up on "Preis", the cloth comes off the
// board on "herausgefunden", and on "Toast ... auf die Butter fällt" a real slice drops from the hand while the camera
// falls along with it. Stage x -3..3, curtain at z = -2.2, audience in front (z > 1.6, lower floor).
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { ctex, rng } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { untone } from "../pigeon/shade";
import { Pen, Outfit, Expr, INK, blobPts, bodyFront } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { LiveCanvas, RoomWorld, Stage, V3, blinkAt, card, clamp01, contact, ease, floorPool, glide, lerp3, personAt } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { Noodle, shoulder } from "../../lib/limbs";
import { flight } from "../../lib/flight";
import { CUT, PSHOTS, W } from "./shots";
import { Crumbs, Splash, makeToast } from "./toast";

const PHY: V3 = [0.05, 0, -0.7], LADY: V3 = [-0.66, 0, -0.85], TX = 0.42, TZ = -0.02, TY = 1.28;
const DROP = W.immer - 1, HIT = W.faellt - 1;
const S = (a: number, b: number, f: number) => glide((f - a) / (b - a));

/** the falling slice: position and turn */
const toastAt = (f: number): { p: V3; r: number } => {
  if (f < DROP) return { p: [TX, TY - 0.5 * (1 - ease.back((f - W.warum + 6) / 12, 1.2)), TZ], r: 0.5 * S(DROP - 8, DROP + 3, f) };
  const u = clamp01((f - DROP) / (HIT - DROP));
  return { p: [TX, 0.03 + (TY - 0.03) * (1 - u ** 1.8), TZ + 0.1 * u], r: 0.5 + (Math.PI - 0.5) * u ** 1.1 };
};

export const stageFlight = flight([
  { f: 0, dur: 0, pos: [-0.75, 1.55, 4.5], look: [-0.25, 1.2, -0.7], toPos: [-0.55, 1.5, 3.9], fov: 42, blur: 2.5 },
  { f: 4, dur: 22, pos: [-0.42, 1.28, 2.15], look: [-0.24, 1.22, -0.7], toPos: [-0.2, 1.26, 1.95], fov: 42 },
  { f: W.preis - 5, dur: 12, pos: [0.36, 0.95, 1.75], look: [0.04, 1.58, -0.6], toPos: [0.02, 0.9, 1.55], fov: 44, roll: -3 },
  { f: W.heraus - 6, dur: 15, pos: [0.4, 1.3, 1.5], look: [0.66, 1.26, -0.95], toPos: [0.6, 1.3, 1.15], fov: 42 },
  { f: W.warum - 1, dur: 13, pos: [TX - 0.05, 1.66, 0.8], look: [TX, 1.25, TZ], toPos: [TX + 0.03, 1.6, 0.74], fov: 38, blur: 5 },
  { f: DROP - 2, dur: 10, pos: (f) => [TX, Math.max(0.5, toastAt(f).p[1] + 0.36), 0.92], look: (f) => toastAt(f).p, fov: 40, blur: 4 },
  { f: HIT + 1, dur: 10, pos: [TX, 0.52, 0.86], look: [TX, 0.03, TZ + 0.1], toPos: [TX, 0.49, 0.78], fov: 38, blur: 4 },
], CUT + 12, [{ f: HIT, k: 1 }]);

// ---------------- textures ----------------
const boards = () => ctex("tsBoards", 1024, 1024, (g, r) => {
  const c = ["#7d5566", "#714b5e", "#86606e", "#785163"];
  for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(i * 128, 0, 128, 1024);
    g.lineWidth = 3; for (let k = 0; k < 9; k++) { g.strokeStyle = r() < 0.5 ? "rgba(50,24,48,0.3)" : "rgba(220,180,190,0.2)"; const x = i * 128 + 10 + r() * 108; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, 340, x - 14, 680, x, 1024); g.stroke(); }
    g.fillStyle = "#432a40"; g.fillRect(i * 128, 0, 6, 1024); const y = r() * 1024; g.fillRect(i * 128, y, 128, 6);
    g.fillStyle = "#3e2110"; for (const d of [-16, 18]) { g.beginPath(); g.arc(i * 128 + 30, y + d, 4, 0, 7); g.arc(i * 128 + 100, y + d, 4, 0, 7); g.fill(); } }
});
const signTex = () => ctex("tsSign", 1400, 420, (g) => {
  g.fillStyle = "#2b3f86"; g.fillRect(0, 0, 1400, 420); g.strokeStyle = "#f2b63c"; g.lineWidth = 22; g.strokeRect(20, 20, 1360, 380); g.lineWidth = 5; g.strokeRect(48, 48, 1304, 324);
  g.textAlign = "center"; g.fillStyle = "#fff6dc"; g.font = "900 170px 'Arial Black', Arial, sans-serif"; g.fillText("IG-NOBELPREIS", 700, 225, 1240);
  g.fillStyle = "#f2b63c"; g.font = "bold 96px Arial, sans-serif"; g.fillText("★  PHYSIK 1996  ★", 700, 340, 1200);
});
/** the board: a table, the slice tumbling off it step by step, a fat red arrow at the butter */
const drawBoard = (g: CanvasRenderingContext2D, t: number) => {
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 720, 900);
  g.strokeStyle = "rgba(90,140,200,0.35)"; g.lineWidth = 3; for (let i = 60; i < 900; i += 60) { g.beginPath(); g.moveTo(0, i); g.lineTo(720, i); g.moveTo(i, 0); g.lineTo(i, 900); g.stroke(); }
  g.fillStyle = "#24304e"; g.textAlign = "center"; g.font = "900 92px 'Arial Black', Arial, sans-serif"; g.fillText("WARUM?", 360, 120);
  g.lineCap = "round"; g.strokeStyle = "#24304e"; g.lineWidth = 20; g.beginPath(); g.moveTo(20, 270); g.lineTo(300, 270); g.moveTo(70, 270); g.lineTo(70, 840); g.stroke();
  g.lineWidth = 12; g.beginPath(); g.moveTo(20, 842); g.lineTo(700, 842); g.stroke();
  const P = [[300, 232, 0.15], [400, 330, 0.9], [462, 470, 1.6], [492, 630, 2.3], [500, 795, 3.14]];
  P.forEach(([x, y, a], i) => {
    const k = clamp01((t - i * 4) / 4); if (!k) return;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(ease.back(k), ease.back(k));
    g.fillStyle = "#a8622a"; g.strokeStyle = "#24304e"; g.lineWidth = 9; g.beginPath(); g.roundRect(-78, -20, 156, 40, 14); g.fill(); g.stroke();
    g.fillStyle = "#ffd23c"; g.beginPath(); g.roundRect(-58, -42, 116, 24, 11); g.fill(); g.stroke(); g.restore();
  });
  const k = clamp01((t - 8) / 14); g.setLineDash([24, 20]); g.strokeStyle = "#3f78c8"; g.lineWidth = 9; g.beginPath();
  for (let i = 0; i <= 30 * k; i++) { const u = i / 30; const x = 360 + 210 * Math.sin(u * 1.5), y = 190 + 560 * u; if (i) g.lineTo(x + 30, y); else g.moveTo(x + 30, y); } g.stroke(); g.setLineDash([]);
  const q = clamp01((t - 20) / 5); if (q) { g.save(); g.translate(300, 760); g.scale(ease.back(q), ease.back(q)); g.fillStyle = "#e0402f"; g.strokeStyle = "#24304e"; g.lineWidth = 8; g.beginPath(); g.moveTo(-170, -26); g.lineTo(-30, -26); g.lineTo(-30, -66); g.lineTo(60, 14); g.lineTo(-30, 94); g.lineTo(-30, 54); g.lineTo(-170, 54); g.closePath(); g.fill(); g.stroke(); g.restore(); }
};

const PROF: Outfit = { jacket: "#7fb0dc", pants: "#3b4468", boots: "#2b2230", skin: "#ffffff", coat: "#f1efe8", tie: "#d8433a", hat: "bald", hair: "#a9a4b4", glasses: "#2a2230", moustache: "#a9a4b4", buttons: "#4a72a8" };
const HOST: Outfit = { jacket: "#3f8a86", pants: "#3a2a4a", boots: "#2b2230", skin: "#ffffff", dress: "#3f8a86", hat: "hair", hairline: 0.25, hair: "#c8703a", buttons: "#f2c94c" };
/** someone in the audience from behind, clapping (c = hands 0 apart .. 1 together) */
const backView = (hair: string, coat: string, c: number, up: boolean) => (p: Pen) => {
  const d = up ? 130 : 60;
  for (const s of [-1, 1]) p.stroke([[300 + s * 78, 560], [300 + s * 170, 500 - d * 0.4], [300 + s * (34 + 66 * (1 - c)), 330 - d]], 26, "#3a2836");
  for (const s of [-1, 1]) p.ell(300 + s * (26 + 66 * (1 - c)), 322 - d, 27, 30, INK, 0);
  const T = blobPts(300, 700, { a: 128, b: 240, nTop: 2.2, nBot: 2.6, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: 4 });
  p.gradFill(T, coat, "#241a3c", -2); p.inkRing(T, 13, 1);
  const H = blobPts(300, 400, { a: 122, b: 114, nTop: 1.8, nBot: 2.3, egg: -0.1, asym: 0.03, rot: 0, noise: 0.01, seed: 9 });
  p.gradFill(H, hair, "#2a1c34", -2); p.inkRing(H, 13, 1);
  for (let i = -2; i <= 2; i++) p.stroke([[300 + i * 18, 300 + Math.abs(i) * 5], [300 + i * 36, 350], [300 + i * 42, 420]], 4, "rgba(30,18,30,0.5)");
};
const star = (p: Pen) => { const g = p.g; g.translate(128, 128); g.fillStyle = "rgba(255,255,240,0.95)"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 12 : i % 4 ? 60 : 122; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); };

export class StageWorld extends RoomWorld {
  grade: GradeParams = { ky: [0.03, 0.115, 0.28, 0.56, 0.82, 0.95, 1], sat: [0.92, 0.96, 0.94], tintS: [0.03, -0.004], tintM: [0, 0.004], tintH: [-0.01, 0.005], vig: [0.34, 0.34] };
  poolLook = { strength: 0.42, radius: 0.62, shade: [0.5, 0.5, 0.86] as V3, warm: [1.05, 1.0, 0.94] as V3 };
  private toast = makeToast(0.28); private splash: Splash; private crumbs: Crumbs; private gold = new THREE.Group();
  private pr: Noodle; private pl: Noodle; private lr: Noodle; private ll: Noodle;
  private board: LiveCanvas; private cloth: THREE.Mesh; private cones: THREE.Mesh[] = [];
  private conf: THREE.InstancedMesh; private cs: { x: number; y: number; z: number; v: number; s: number; p: number }[] = [];
  private bulbs: THREE.Mesh[] = [];

  constructor() {
    super((_id, f) => stageFlight.cam(f), PSHOTS);
    this.ownLight = { lit: [1.5, 1.3, 1.08], shade: [0.33, 0.3, 0.6], lift: [0.03, 0.03, 0.09], charTint: [1, 1, 1], charShade: 1, charGrad: 0.035, sideTint: [0.93, 0.94, 1.03], az: -55, el: 42 };
    this.seedSun(1, -60, 42);
    const b = new Batch(), n = new Batch(), R = this.root;
    const M = {
      wood: lam("tsWood", () => ({ map: boards() })), edge: lam("tsEdge", () => ({ color: "#7a4522" })), red: lam("tsRed", () => ({ color: "#a63a44" })), redD: lam("tsRedD", () => ({ color: "#84303e" })),
      gold: lam("tsGold", () => ({ color: "#f0b232" })), goldD: lam("tsGoldD", () => ({ color: "#b9771c" })), sign: lam("tsSignM", () => ({ map: signTex() })), navy: lam("tsNavy", () => ({ color: "#2b3f86" })),
      hall: lam("tsHall", () => ({ color: "#3b3a74" })), easel: lam("tsEasel", () => ({ color: "#8a5630" })), cream: lam("tsCream", () => ({ color: "#f4e6c4" })), cloth: lam("tsCloth", () => ({ color: "#4f86c9", side: THREE.DoubleSide })),
    };
    // floor, front edge, hall floor
    n.add(quad(V(-4, 0, 1.5), V(4, 0, 1.5), V(4, 0, -2.6), V(-4, 0, -2.6), 4, 2.05), M.wood);
    b.add(boxGeo(V(-4, -0.06, 1.44), V(4, 0.012, 1.54)), M.gold); n.add(boxGeo(V(-4, -1, 1.4), V(4, -0.06, 1.5)), M.edge); n.add(quad(V(-6, -1, 7), V(6, -1, 7), V(6, -1, 1.4), V(-6, -1, 1.4)), M.hall);
    // pleated curtain
    const pleat = (x0: number, x1: number, z: number, h: number, k: number, m: THREE.Material) => {
      const N = Math.round((x1 - x0) * 44), P = (i: number) => { const x = x0 + ((x1 - x0) * i) / N; return [x, z + 0.075 * Math.sin(x * k) + 0.03 * Math.sin(x * k * 0.37 + 1)] as const; };
      for (let i = 0; i < N; i++) { const [xa, za] = P(i), [xb, zb] = P(i + 1); n.add(quad(V(xa, 0, za), V(xb, 0, zb), V(xb, h, zb), V(xa, h, za)), m); }
    };
    pleat(-4, 4, -2.25, 4, 17, M.red); pleat(-3.2, -1.45, -1.5, 4, 22, M.redD); pleat(1.65, 3.2, -1.6, 4, 22, M.redD);
    b.add(boxGeo(V(-4, 0.02, -2.15), V(4, 0.14, -2.1)), M.gold);
    for (const x of [-1.5, 1.7]) { b.add(new THREE.SphereGeometry(0.07, 14, 10).translate(x, 1.25, -1.42), M.gold); b.add(new THREE.ConeGeometry(0.06, 0.24, 12).translate(x, 1.08, -1.42), M.goldD); }
    // sign over the stage with bulbs
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.57), M.sign); sg.position.set(-0.05, 2.36, -1.9); R.add(sg); b.add(boxGeo(V(-1.04, 2.05, -2.0), V(0.94, 2.67, -1.92)), M.goldD);
    for (const x of [-0.8, 0.7]) b.add(boxGeo(V(x, 2.67, -1.97), V(x + 0.02, 4, -1.95)), M.goldD);
    for (let i = 0; i < 26; i++) { const top = i < 13, m = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff" })); m.position.set(-1.0 + (i % 13) * 0.158, top ? 2.69 : 2.03, -1.88); m.layers.set(NOINK); R.add(m); this.bulbs.push(m); }
    // footlights, flower tubs, lectern with a sign
    for (let i = -4; i <= 4; i++) { b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.09, 14).translate(i * 0.5 + 0.1, 0.045, 1.28), M.goldD); const g = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 1.8, 1.0) })); g.position.set(i * 0.5 + 0.1, 0.1, 1.25); R.add(g); }
    addLamp(R, [0.1, 0.3, 1.1], { power: 1.1, reach: 2.6, bulb: 0, halo: 0 }); addLamp(R, [-0.1, 2.2, -1.6], { power: 0.7, reach: 2.2, bulb: 0, halo: 0 });
    b.add(boxGeo(V(-1.32, 0, -0.95), V(-1.0, 1.02, -0.65)), M.easel); b.add(boxGeo(V(-1.38, 1.02, -1.0), V(-0.94, 1.08, -0.58)), M.edge); b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8).translate(-1.15, 1.19, -0.7), M.navy); b.add(new THREE.SphereGeometry(0.028, 12, 9).translate(-1.15, 1.31, -0.7), M.navy);
    // easel and board
    for (const x of [0.48, 1.12]) b.add(boxGeo(V(x, 0, -1.2), V(x + 0.045, 1.95, -1.16)), M.easel);
    b.add(boxGeo(V(0.4, 0.72, -1.15), V(1.26, 0.78, -1.04)), M.easel); b.add(boxGeo(V(0.41, 0.78, -1.14), V(1.25, 1.84, -1.1)), M.easel);
    this.board = new LiveCanvas(R, 720, 900, 0.78, 0.98, [0.83, 1.31, -1.09]);
    this.cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.2, 26, 26), M.cloth); this.cloth.castShadow = true; R.add(this.cloth);
    // the golden toast
    const gt = makeToast(0.36, false); gt.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = M.gold; }); gt.rotation.x = Math.PI / 2; gt.position.y = 0.32; this.gold.add(gt);
    const gb = new Batch(); gb.add(new THREE.CylinderGeometry(0.1, 0.13, 0.08, 20).translate(0, 0.04, 0), M.navy); gb.add(new THREE.CylinderGeometry(0.03, 0.06, 0.08, 14).translate(0, 0.12, 0), M.goldD); gb.build(this.gold); R.add(this.gold);
    // light cones
    for (const [x, c] of [[-1.5, "#ffe2a8"], [1.5, "#a8c8ff"], [0.1, "#fff0cc"]] as const) {
      const g = new THREE.ConeGeometry(0.75, 4.6, 40, 1, true); g.translate(0, -2.3, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.04, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, 4.2, -1.1); m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.cones.push(m);
    }
    // confetti
    const q = rng(17), N = 190; this.conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.026, 0.04), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N); this.conf.frustumCulled = false; this.conf.layers.set(NOINK);
    const C = ["#ffd23c", "#e8483c", "#4f9be0", "#fff6e0", "#5cbf7a"].map((c) => untone(c));
    for (let i = 0; i < N; i++) { this.cs.push({ x: -1.7 + 3.4 * q(), y: 3.2 * q(), z: -1.7 + 2.9 * q(), v: 0.55 + 0.5 * q(), s: 3 + 6 * q(), p: 6.28 * q() }); this.conf.setColorAt(i, C[i % 5]); } R.add(this.conf);
    R.add(this.toast); this.splash = new Splash(R, 0.28, 3); this.crumbs = new Crumbs(R, 26, 5, 0.0055);
    this.pr = new Noodle(R, "#4a4250"); this.pl = new Noodle(R, "#4a4250"); this.lr = new Noodle(R); this.ll = new Noodle(R);
    n.build(R, false); b.build(R);
  }

  protected tick(_id: number, f: number) {
    this.bulbs.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.setRGB(...(((i + Math.floor(f / 5)) % 3 ? [2.4, 1.75, 0.8] : [0.8, 0.45, 0.18]) as V3)));
    this.cones.forEach((m, i) => { m.rotation.z = [0.36, -0.36, 0][i] + 0.12 * Math.sin(f / 22 + i * 2); m.rotation.x = 0.1 * Math.sin(f / 31 + i); });
    const o = new THREE.Object3D();
    this.cs.forEach((c, i) => { const y = (((c.y - (f / 30) * c.v) % 3.2) + 3.2) % 3.2; o.position.set(c.x + 0.12 * Math.sin(f / 13 + c.p), y, c.z); o.rotation.set(c.p + f / c.s, c.p * 2 + f / (c.s + 3), 0); o.updateMatrix(); this.conf.setMatrixAt(i, o.matrix); }); this.conf.instanceMatrix.needsUpdate = true;
    this.board.redraw("b" + Math.max(0, f - W.heraus - 4), (g) => drawBoard(g, f - W.heraus - 4));
    // the cloth hangs over the board, is gripped, then whipped off to the left
    const pull = clamp01((f - W.heraus + 1) / 11), P = this.cloth.geometry.attributes.position as THREE.BufferAttribute; this.cloth.visible = pull < 1;
    for (let i = 0; i < P.count; i++) {
      const u = (i % 27) / 26, v = Math.floor(i / 27) / 26, e = pull ** 1.6, lag = clamp01(e * 1.7 - u * 0.5 - v * 0.2);
      P.setXYZ(i, 0.34 + u * 0.98 - lag * 1.1, 1.9 - v * 1.2 - 1.9 * lag * lag + 0.1 * Math.sin(lag * 7 + u * 5), -1.03 + 0.03 * Math.sin(u * 22 + f / 9) + 0.14 * Math.sin(lag * 2.4));
    } P.needsUpdate = true; this.cloth.geometry.computeVertexNormals();
    // golden toast: handed over, hoisted, tucked down again
    const A: V3 = [-0.34, 0.66, -0.42], B: V3 = [0.05, 0.68, -0.42], C: V3 = [0.05, 1.72, -0.55], D: V3 = [-0.28, 0.82, -0.5];
    const g = f < W.preis - 6 ? lerp3(A, B, S(4, W.preis - 8, f)) : f < W.heraus - 10 ? lerp3(B, C, ease.back((f - W.preis + 6) / 12, 1.5)) : lerp3(C, D, S(W.heraus - 10, W.heraus + 2, f));
    this.gold.position.set(...g); this.gold.rotation.set(0, 0.5 * Math.sin(f / 11), 0.06 * Math.sin(f / 6));
    // the real slice
    const t = toastAt(f), q = f >= HIT ? Math.exp(-(f - HIT) / 3) : 0; this.toast.visible = f >= W.warum - 6;
    this.toast.position.set(t.p[0], t.p[1] + (f >= HIT ? 0.012 + 0.05 * Math.max(0, Math.sin((f - HIT) / 2.4)) * Math.exp(-(f - HIT) / 4) : 0), t.p[2]); this.toast.rotation.set(t.r, f < DROP ? 0.16 : 0.16 - 0.3 * clamp01((f - DROP) / 18), 0);
    this.toast.scale.set(0.28 * (1 + 0.12 * q), 0.28 * (1 - 0.35 * q), 0.28 * (1 + 0.12 * q));
    this.splash.set(f - HIT, [TX, 0.004, TZ + 0.1]); this.crumbs.set(f - HIT, [TX, 0.05, TZ + 0.1], 0.0);
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = new THREE.Vector3(...stageFlight.cam(f).pos), g = this.gold.position;
    // physicist
    const px = f < W.heraus ? PHY[0] : PHY[0] + 0.12 * S(W.heraus - 8, W.heraus + 4, f), at: V3 = [px, 0, PHY[2]];
    const ex: Expr = f < W.preis - 6 ? "smile" : f < W.heraus - 6 ? "laugh" : f < W.warum ? "smile_closed" : f < HIT ? "smile" : "shock";
    const tilt = f < W.heraus - 6 ? 2 * Math.sin(f / 7) : f < W.warum ? 4 : 3, hop = f > W.preis - 4 && f < W.heraus - 6 ? 0.05 * Math.abs(Math.sin((f - W.preis) / 4.2)) : 0; at[1] = hop;
    const fo = { expr: ex, mode: "stand" as const, noArms: true, tilt, light, look: f < W.preis - 4 ? -0.8 : f < W.heraus ? 0 : 0.8, facing: (f < W.preis - 4 ? -1 : f < W.heraus - 4 ? 0 : 1) as -1 | 0 | 1, blink: blinkAt(f, 4), seed: 3 };
    out.places.push(personAt("prof", PROF, at[0], at[2], fo, undefined, hop)); contact(out, at[0], 0, at[2] + 0.02, 0.62);
    const sl = shoulder(at, c, -1, 1, tilt), sr = shoulder(at, c, 1, 1, tilt), both = f < W.heraus - 4;
    const tp = this.toast.position, holdG: V3 = [g.x - 0.1, g.y + 0.08, g.z + 0.04], holdR: V3 = [g.x + 0.12, g.y + 0.08, g.z + 0.04];
    const reach = S(W.preis - 16, W.preis - 8, f), rest = (s: number): V3 => [at[0] + s * 0.3, 0.78, at[2] + 0.12];
    this.pl.set(sl, lerp3(rest(-1), holdG, reach), [-0.07, f < W.preis ? -0.1 : 0.02, 0.06]);
    const cg: V3 = [0.42, 1.78, -0.98], pulled: V3 = [0.2, 1.0, -0.25], under: V3 = [TX + 0.02, tp.y - 0.045, TZ - 0.05], open: V3 = [TX + 0.2, 1.12, -0.32];
    const hr = both ? lerp3(rest(1), holdR, reach) : f < W.heraus ? lerp3(holdR, cg, S(W.heraus - 8, W.heraus - 1, f)) : f < W.warum - 7 ? lerp3(cg, pulled, ease.out((f - W.heraus) / 9)) : f < DROP ? lerp3([TX, 0.7, -0.2], under, S(W.warum - 7, W.warum + 2, f)) : lerp3([TX + 0.02, TY - 0.045, TZ - 0.05], open, ease.out((f - DROP) / 7));
    this.pr.set(sr, hr, [0.07, both && f >= W.preis ? 0.02 : -0.1, 0.05]);
    // host
    const hx: Expr = f < W.preis - 6 ? "grin" : f < HIT ? "laugh" : "shock", clap = f > W.preis, cl = 0.5 + 0.5 * Math.sin(f / 1.9), ht = 2 * Math.sin(f / 9);
    out.places.push(personAt("host", HOST, LADY[0], LADY[2], { expr: hx, mode: "stand", noArms: true, tilt: ht, light, facing: 1, look: 0.7, blink: blinkAt(f, 11), seed: 8 })); contact(out, LADY[0], 0, LADY[2] + 0.02, 0.7);
    const a = shoulder(LADY, c, -1, 1, ht), d = shoulder(LADY, c, 1, 1, ht), give = S(W.preis - 9, W.preis + 1, f);
    this.ll.set(a, lerp3([g.x - 0.12, g.y + 0.04, g.z + 0.06], [LADY[0] - 0.02 - 0.1 * cl, 1.16, LADY[2] + 0.32], clap ? 1 : give), [-0.06, -0.12, 0.04]);
    this.lr.set(d, lerp3([g.x + 0.02, g.y + 0.02, g.z + 0.1], [LADY[0] + 0.06 + 0.1 * cl, 1.16, LADY[2] + 0.32], clap ? 1 : give), [0.06, -0.12, 0.04]);
    // audience: backs of heads in the foreground, clapping out of step, flashes going off
    const H = ["#7a4a2c", "#c98a3a", "#3a2c3c", "#9c4a34", "#5c4030"], K = ["#33548c", "#8c3a4a", "#3f7a62", "#6a4a8c", "#a8642c"];
    [[-1.12, 2.5], [-0.42, 2.85], [0.22, 2.6], [0.72, 2.95], [-0.05, 3.5], [-1.3, 3.4]].forEach(([x, z], i) => {
      const k = Math.round((0.5 + 0.5 * Math.sin(f / 2.1 + i * 1.7)) * 3) / 3, up = (Math.floor(f / 14) + i) % 3 === 0 && f > W.preis - 4;
      out.places.push({ key: `aud${i}|${k}|${up}`, x, y: -0.5 + 0.03 * Math.abs(Math.sin(f / 5 + i)), z, draw: backView(H[i % 5], K[i % 5], k, up) });
    });
    [[-1.0, 1.9, 2], [0.9, 1.6, 13], [-0.6, 1.2, 26], [0.75, 2.3, 34], [-0.9, 2.0, 41], [0.3, 1.5, 47]].forEach(([x, y, t0], i) => { const u = f - t0; if (u >= 0 && u < 5) card(out, "flash", 256, 256, star, x, y - 0.5, 1.7, 0.75 * [0.7, 1, 0.8, 0.5, 0.25][u], true, i); });
    if (f > W.preis && f < W.heraus - 4) { const u = (f - W.preis) % 13; if (u < 8) card(out, "flash", 256, 256, star, g.x + 0.13, g.y + 0.46, g.z + 0.1, 0.42 * Math.sin((u / 8) * Math.PI), true, f / 14); }
    floorPool(out, 0.1, 0, -0.5, 2.8, "255,226,170", 0.34);
    if (f >= DROP - 14 && f < HIT + 3) contact(out, TX, 0.002, TZ + 0.08, 0.2 + 0.26 * clamp01((f - DROP) / 18));
    return out;
  }
}
void bodyFront;
