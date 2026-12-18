// Place 3, the TV studio: a basket of 300 slices, the presenter checks one with a magnifier ("genau wissen"), two crew
// throw armfuls into the air, the camera rises with them into the lighting rig, they rain down half and half, the screen
// shows 150 : 150, a slice has landed on the presenter's head as he shrugs "Reiner Zufall", then flicks a coin.
// Studio x -3..3, cyclorama at z = -2.6. Landing area x -1.4..1.4, z -1.3..0.7.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { ctex, rng } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import type { Outfit } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { LiveCanvas, RoomWorld, Stage, V3, card, clamp01, contact, floorPool, lerp3 } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { A, PSHOTS, at } from "./shots";
import { Puppet, S, hit, path } from "./puppet";
import { Slab, heap, slab } from "./heap";

const K = { team: at("Fernsehteam"), genau: at("genau", 1), wirft: at("wirft", 1), luft: at("Luft.", 1), haelfte: at("Hälfte", 1), butter: at("Butter,", 1), andere: at("andere"),
  zufall: at("Zufall“,"), sagen: at("sagen"), wie: at("„wie"), muenze: at("Münze.“") };
const PRES: V3 = [-0.7, 0, -0.25], CA: V3 = [-0.12, 0, -1.05], CB: V3 = [0.62, 0, -1.05], CART: V3 = [0.25, 0, -0.62], MON: V3 = [1.55, 1.62, -1.9];
const G = 3.9, N = 30, TW = 0.2, HEAD: V3 = [PRES[0] + 0.02, 1.66, PRES[2] + 0.04];
type Fly = { a: V3; b: V3; t0: number; T: number; up: boolean; spin: number; yaw: number };
const q = rng(57);
const FLY: Fly[] = Array.from({ length: N }, (_, i) => {
  const from = i % 2 ? CB : CA, a: V3 = [from[0] + 0.1 * (q() - 0.5), 1.25, from[2] + 0.32], t0 = K.wirft + (i % 3) * 2 + (i % 2), T = K.haelfte - 4 - t0 + Math.round(30 * q());
  const b: V3 = i === 7 ? HEAD : [-1.3 + 2.7 * q(), 0.025, -0.9 + 1.5 * q()], up = i === 7 ? true : i % 2 === 0;
  return { a, b, t0, T, up, spin: (up ? 2 : 1) + 2 * Math.round(q() * 2), yaw: q() * 6.28 };
});
/** a throw: straight line in x/z, a parabola in y that ends at b after T frames */
const flyAt = (s: Fly, f: number): { p: V3; r: number; done: boolean } => {
  const u = clamp01((f - s.t0) / s.T), t = (u * s.T) / 30, Ts = s.T / 30, vy = (s.b[1] - s.a[1] + 0.5 * G * Ts * Ts) / Ts;
  return { p: [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + vy * t - 0.5 * G * t * t, s.a[2] + (s.b[2] - s.a[2]) * u], r: Math.PI * s.spin * u, done: u >= 1 };
};
const COIN0 = K.wie - 2, COINT = K.muenze - 4 - COIN0;
const coinAt = (f: number): V3 => { const u = clamp01((f - COIN0) / COINT), h = 4 * u * (1 - u); return [PRES[0] + 0.3 - 0.05 * u, 1.18 + 0.75 * h, PRES[2] + 0.18 + 0.12 * u]; };

export const tvFlight = flight([
  { f: A.tv - 12, dur: 0, pos: [0.42, 1.36, 0.08], look: [CART[0], 0.98, CART[2]], toPos: [0.4, 1.34, 0.2], fov: 40, blur: 4 },
  { f: K.team - 4, dur: 16, pos: [1.05, 1.62, 3.5], look: [0, 1.25, -0.8], toPos: [0.8, 1.56, 3.1], fov: 50, blur: 2 },
  { f: K.genau - 6, dur: 12, pos: [0.05, 1.42, 1.45], look: [PRES[0] + 0.55, 1.15, PRES[2] - 0.2], toPos: [0.0, 1.4, 1.3], fov: 46, blur: 3 },
  { f: K.wirft - 8, dur: 10, pos: [0.3, 0.62, 2.3], look: [0.2, 1.3, -0.8], toPos: [0.25, 0.7, 2.1], fov: 54, blur: 2 },
  { f: K.wirft + 14, dur: 20, pos: [0.25, 1.1, 2.3], look: [0.1, 2.9, -0.6], toPos: [0.2, 1.3, 2.0], fov: 60, roll: 4, blur: 2 },
  { f: K.haelfte - 6, dur: 12, pos: [0.55, 0.34, 1.65], look: [0.05, 0.12, -0.3], toPos: [0.5, 0.4, 1.45], fov: 52, blur: 3 },
  { f: K.butter - 6, dur: 12, pos: [0.82, 1.52, 0.55], look: [MON[0], MON[1], MON[2]], toPos: [0.9, 1.54, 0.2], fov: 44, blur: 3 },
  { f: K.zufall - 12, dur: 12, pos: [-0.3, 1.32, 1.5], look: [PRES[0], 1.16, PRES[2]], toPos: [-0.36, 1.3, 1.3], fov: 46, blur: 3 },
  { f: K.wie + 2, dur: 12, pos: (f) => { const c = coinAt(f); return [c[0] + 0.35, c[1] + 0.05, c[2] + 0.75]; }, look: (f) => coinAt(f), fov: 40, blur: 5 },
], A.toss + 12, []);

const cycTex = () => ctex("tvCyc", 512, 1024, (g) => { const s = g.createLinearGradient(0, 0, 0, 1024); s.addColorStop(0, "#3b3f9e"); s.addColorStop(0.55, "#6a4fc0"); s.addColorStop(1, "#c25ca8"); g.fillStyle = s; g.fillRect(0, 0, 512, 1024); });
const floorTex = () => ctex("tvFloor", 1024, 1024, (g) => { g.fillStyle = "#4a5a8c"; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 4; for (let i = 0; i < 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); } g.fillStyle = "#ffd23c"; for (const [x, y] of [[300, 400], [700, 420], [500, 700]]) { g.fillRect(x - 40, y - 6, 80, 12); g.fillRect(x - 6, y - 40, 12, 80); } });
const sign = () => ctex("tvSign", 1200, 360, (g) => { g.fillStyle = "#1d1640"; g.fillRect(0, 0, 1200, 360); g.textAlign = "center"; g.font = "900 170px 'Arial Black', Arial, sans-serif"; g.lineWidth = 26; g.strokeStyle = "#ff5fa8"; g.strokeText("WISSEN LIVE", 600, 238, 1100); g.fillStyle = "#fff4fa"; g.fillText("WISSEN LIVE", 600, 238, 1100); });
const label = () => ctex("tvLabel", 400, 220, (g) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 400, 220); g.strokeStyle = "#d8503c"; g.lineWidth = 16; g.strokeRect(8, 8, 384, 204); g.fillStyle = "#d8503c"; g.textAlign = "center"; g.font = "900 150px 'Arial Black', Arial, sans-serif"; g.fillText("300", 200, 172, 360); });
const onair = () => ctex("tvAir", 400, 160, (g) => { g.fillStyle = "#e8322c"; g.beginPath(); g.roundRect(0, 0, 400, 160, 30); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 96px 'Arial Black', Arial, sans-serif"; g.fillText("ON AIR", 200, 116, 370); });
const coinTex = () => ctex("tvCoin", 256, 256, (g) => { g.fillStyle = "#f2b632"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = "#b9771c"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = "#b9771c"; g.textAlign = "center"; g.font = "900 140px 'Arial Black', Arial, sans-serif"; g.fillText("1", 128, 178); });

const PRESENTER: Outfit = { jacket: "#e0603c", pants: "#2c2a48", boots: "#2b2230", skin: "#ffffff", hat: "hair", hairline: 0.25, hair: "#2c2436", tie: "#3f78c8", buttons: "#ffe9b0" };
const CREW = (cap: string, jacket: string): Outfit => ({ jacket, pants: "#3a3a52", boots: "#e8e2d0", skin: "#ffffff", hat: "beanie", cap, buttons: "#fff0d0" });
const CAMOP: Outfit = { jacket: "#5fa85c", pants: "#3a3a52", boots: "#2b2230", skin: "#ffffff", hat: "hair", hairline: 0.25, hair: "#c8703a", beard: "#c8703a" };

export class TvWorld extends RoomWorld {
  grade: GradeParams = { ky: [0.035, 0.12, 0.29, 0.565, 0.83, 0.955, 1], sat: [1.0, 1.06, 1.02], tintS: [0.03, -0.01], tintM: [0, 0.004], tintH: [-0.01, 0.006], vig: [0.3, 0.36] };
  poolLook = { strength: 0.38, radius: 0.64, shade: [0.5, 0.48, 0.86] as V3, warm: [1.05, 1.0, 0.95] as V3 };
  private fly: THREE.Group[] = []; private screen: LiveCanvas; private coin = new THREE.Group(); private glass = new THREE.Group(); private mic = new THREE.Group();
  private pres: Puppet; private ca: Puppet; private cb: Puppet; private op: Puppet; private cans: THREE.Group[] = []; private basket = new THREE.Group();
  constructor() {
    super((_id, f) => tvFlight.cam(f), PSHOTS);
    this.ownLight = { lit: [1.5, 1.32, 1.12], shade: [0.42, 0.4, 0.74], lift: [0.03, 0.03, 0.09], charTint: [1, 1, 1], charShade: 1, charGrad: 0.03, sideTint: [0.94, 0.94, 1.04] };
    this.seedSun(3, -60, 44);
    const b = new Batch(), n = new Batch(), R = this.root, c = (k: string, hex: string) => lam("tv" + k, () => ({ color: hex }));
    const M = { floor: lam("tvFloorM", () => ({ map: floorTex() })), cyc: lam("tvCycM", () => ({ map: cycTex() })), dark: c("Dark", "#2c2a40"), steel: c("Steel", "#a8b2c0"), black: c("Black", "#24222e"), red: c("Red", "#e0403c"), yel: c("Yel", "#ffd23c"), wood: c("Wood", "#b87840"), white: c("White", "#fbf7ee"), gold: c("Gold", "#f2b632"), glass: c("Glass", "#bfe6ff"), cream: c("Cream", "#f4e6c4") };
    const bx = (m: THREE.Material, lo: V3, hi: V3, to = b) => to.add(boxGeo(V(...lo), V(...hi), 0, true), m);
    n.add(quad(V(-4, 0, 4), V(4, 0, 4), V(4, 0, -2.6), V(-4, 0, -2.6), 4, 3.3), M.floor);
    for (let i = 0; i < 24; i++) { const a0 = (i / 24) * Math.PI, a1 = ((i + 1) / 24) * Math.PI, r = 0.6, P = (a: number) => [-4 + 0 * a, -2.6 + 0, 0] as const; void P; n.add(quad(V(-4, r - r * Math.cos(a0 / 2), -2.6 - r * Math.sin(a0 / 2) + 0.6), V(4, r - r * Math.cos(a0 / 2), -2.6 - r * Math.sin(a0 / 2) + 0.6), V(4, r - r * Math.cos(a1 / 2), -2.6 - r * Math.sin(a1 / 2) + 0.6), V(-4, r - r * Math.cos(a1 / 2), -2.6 - r * Math.sin(a1 / 2) + 0.6), 1, 0.08), M.cyc); }
    n.add(quad(V(-4, 0.6, -2.6), V(4, 0.6, -2.6), V(4, 4.5, -2.6), V(-4, 4.5, -2.6), 1, 1, 0, 0.1), M.cyc); n.add(quad(V(-4, 4.2, 4), V(-4, 4.2, -2.6), V(4, 4.2, -2.6), V(4, 4.2, 4), 2, 2), M.dark);
    const pl = (t: THREE.Texture, w: number, h: number, p: V3, to: THREE.Object3D = R) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.15, 1.15, 1.15) })); m.position.set(...p); m.layers.set(NOINK); to.add(m); return m; };
    pl(sign(), 2.0, 0.6, [-0.3, 2.55, -2.55]); pl(onair(), 0.42, 0.17, [-1.9, 2.2, -2.55]);
    // lighting truss with cans
    for (const z of [-1.9, 0.4]) bx(M.steel, [-2.6, 3.4, z - 0.04], [2.6, 3.48, z + 0.04]); for (const x of [-2.6, 2.56]) bx(M.steel, [x, 3.4, -1.9], [x + 0.04, 3.48, 0.4]);
    for (let i = 0; i < 6; i++) { const g = new THREE.Group(), lb = new Batch(); lb.add(new THREE.CylinderGeometry(0.1, 0.13, 0.26, 16), M.black); lb.add(new THREE.CylinderGeometry(0.105, 0.105, 0.01, 16).translate(0, -0.13, 0), M.yel); lb.build(g); const x = -2 + i * 0.8; g.position.set(x, 3.25, i % 2 ? -1.9 : 0.4); g.rotation.x = i % 2 ? 0.6 : -0.6; R.add(g); this.cans.push(g); const bl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.3, 1.7), side: THREE.DoubleSide })); bl.rotation.x = Math.PI / 2; bl.position.y = -0.14; bl.layers.set(NOINK); g.add(bl); }
    // cones of light
    for (const [x, col] of [[-0.8, "#ffe6b0"], [0.8, "#b0c8ff"]] as const) { const g = new THREE.ConeGeometry(0.8, 3.4, 32, 1, true).translate(0, -1.7, 0), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.045, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, 3.3, -0.6); m.layers.set(NOINK); m.renderOrder = 3; R.add(m); }
    // monitor on a stand
    bx(M.black, [MON[0] - 0.62, MON[1] - 0.38, MON[2] - 0.06], [MON[0] + 0.62, MON[1] + 0.38, MON[2] - 0.01]); bx(M.dark, [MON[0] - 0.04, 0, MON[2] - 0.1], [MON[0] + 0.04, MON[1] - 0.36, MON[2] - 0.05]); bx(M.dark, [MON[0] - 0.35, 0, MON[2] - 0.3], [MON[0] + 0.35, 0.04, MON[2] + 0.1]);
    this.screen = new LiveCanvas(R, 1100, 660, 1.16, 0.7, [MON[0], MON[1], MON[2]]);
    // the cart with the basket of slices
    bx(M.steel, [CART[0] - 0.35, 0.66, CART[2] - 0.22], [CART[0] + 0.35, 0.7, CART[2] + 0.22]); for (const dx of [-0.32, 0.29]) for (const dz of [-0.2, 0.17]) bx(M.steel, [CART[0] + dx, 0.04, CART[2] + dz], [CART[0] + dx + 0.03, 0.66, CART[2] + dz + 0.03]);
    for (const dx of [-0.31, 0.3]) for (const dz of [-0.19, 0.18]) b.add(new THREE.SphereGeometry(0.035, 10, 8).translate(CART[0] + dx, 0.035, CART[2] + dz), M.black);
    const kb = new Batch(); kb.add(new THREE.CylinderGeometry(0.3, 0.24, 0.2, 24, 1, true).translate(0, 0.1, 0), M.wood); kb.add(new THREE.CylinderGeometry(0.24, 0.24, 0.01, 24).translate(0, 0.005, 0), M.wood); kb.add(new THREE.TorusGeometry(0.3, 0.015, 8, 30).rotateX(Math.PI / 2).translate(0, 0.2, 0), M.wood); kb.build(this.basket);
    const st: Slab[] = []; for (let i = 0; i < 9; i++) st.push({ p: [0.1 * Math.cos(i * 2.4) * (i > 2 ? 1.6 : 0.6), 0.06 + 0.05 * (i % 3) + 0.05 * Math.floor(i / 5), 0.1 * Math.sin(i * 2.4) * (i > 2 ? 1.6 : 0.6)], r: [0.4 * Math.sin(i), i, 0.4 * Math.cos(i * 1.3)], w: TW }); this.basket.add(heap(st));
    pl(label(), 0.28, 0.15, [0, 0.13, 0.31], this.basket); this.basket.position.set(CART[0], 0.7, CART[2]); R.add(this.basket);
    // studio camera on its tripod (right, turned to the presenter)
    const cg = new THREE.Group(), cbb = new Batch(); cbb.add(boxGeo(V(-0.16, -0.14, -0.3), V(0.16, 0.14, 0.25)), M.dark); cbb.add(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 18).rotateX(Math.PI / 2).translate(0, 0, -0.42), M.black); cbb.add(boxGeo(V(-0.1, 0.14, 0.05), V(0.1, 0.24, 0.22)), M.black);
    for (let i = 0; i < 3; i++) { const a = i * 2.09; cbb.add(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 8).rotateX(0.32).rotateY(a).translate(0.18 * Math.sin(a), -0.72, 0.18 * Math.cos(a)), M.steel); } cbb.build(cg);
    const red = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.2) })); red.position.set(0.12, 0.1, -0.31); red.layers.set(NOINK); cg.add(red);
    cg.position.set(1.15, 1.32, 0.55); cg.rotation.y = -Math.atan2(PRES[0] - 1.15, PRES[2] - 0.55) + Math.PI; R.add(cg);
    // flying slices, coin, magnifier, mic
    for (let i = 0; i < N; i++) { const m = slab(TW); R.add(m); this.fly.push(m); }
    const co = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 32), [M.gold, lam("tvCoinM", () => ({ map: coinTex() })), lam("tvCoinM", () => ({ map: coinTex() }))]); co.castShadow = true; this.coin.add(co); R.add(this.coin);
    const gb = new Batch(); gb.add(new THREE.TorusGeometry(0.075, 0.012, 8, 28), M.black); gb.add(boxGeo(V(-0.012, -0.24, -0.012), V(0.012, -0.08, 0.012)), M.wood); gb.build(this.glass); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 28), new THREE.MeshBasicMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.35 })); lens.layers.set(NOINK); this.glass.add(lens); R.add(this.glass);
    const mb = new Batch(); mb.add(new THREE.CylinderGeometry(0.018, 0.014, 0.16, 12).translate(0, -0.06, 0), M.black); mb.add(new THREE.SphereGeometry(0.035, 12, 10).translate(0, 0.04, 0), M.steel); mb.add(boxGeo(V(-0.03, -0.03, -0.03), V(0.03, 0.01, 0.03)), M.red); mb.build(this.mic); R.add(this.mic);
    this.pres = new Puppet(R, "pres", PRESENTER, 21, 1, "#7a2c22"); this.ca = new Puppet(R, "crewA", CREW("#d8503c", "#3f78c8"), 22, 1, "#24305a"); this.cb = new Puppet(R, "crewB", CREW("#ffd23c", "#9a5cb8"), 23, 1, "#3c2450"); this.op = new Puppet(R, "op", CAMOP, 24, 1, "#2c4c2a");
    addLamp(R, [-0.8, 2.6, 0.4], { power: 1.3, reach: 4, bulb: 0, halo: 0, color: "#fff0d0" }); addLamp(R, [1.2, 2.4, -1.4], { power: 1.0, reach: 4, bulb: 0, halo: 0, color: "#d8c8ff" });
    n.build(R, false); b.build(R);
  }
  protected tick(_id: number, f: number) {
    FLY.forEach((s, i) => { const m = this.fly[i], y = flyAt(s, f), land = f - s.t0 - s.T, qq = land >= 0 ? Math.exp(-land / 3) : 0; m.visible = f >= s.t0 - 4;
      const hold: V3 = [s.a[0] + 0.05 * Math.sin(i), 0.8 + 0.035 * (i % 4), s.a[2] + 0.1];
      m.position.set(...(f < s.t0 ? hold : y.p)); if (i === 7 && y.done) m.position.y = HEAD[1] + 0.01 * Math.sin(f / 3);
      m.rotation.set(f < s.t0 ? 1.4 : y.r, s.yaw, 0, "YXZ");
      m.scale.set(TW * (1 + 0.12 * qq), TW * (1 - 0.3 * qq), TW * (1 + 0.12 * qq)); });
    const cu = clamp01((f - COIN0) / COINT); this.coin.visible = f >= K.wie - 6; this.coin.position.set(...coinAt(f)); this.coin.rotation.set(f < COIN0 ? 0.4 : Math.PI * 9 * cu + 0.4, 0.6, 0.2);
    this.cans.forEach((g, i) => { g.rotation.z = 0.15 * Math.sin(f / 21 + i * 1.7); });
    const lo = Math.round(150 * S(K.haelfte - 2, K.butter + 2, f)), hi = Math.round(150 * S(K.haelfte + 2, K.andere + 2, f)), big = f > K.butter - 4;
    this.screen.redraw(`s${lo}|${hi}|${big}`, (g) => {
      g.fillStyle = "#14183a"; g.fillRect(0, 0, 1100, 660); g.textAlign = "center"; g.fillStyle = "#ffd65a"; g.font = "900 78px 'Arial Black', Arial, sans-serif"; g.fillText("TOAST-WURF", 550, 100, 1000);
      for (const [x, v, t, col] of [[290, lo, "BUTTER UNTEN", "#ff6b5a"], [810, hi, "BUTTER OBEN", "#6bd28a"]] as const) { const h = 360 * (v / 150); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x - 120, 170, 240, 360); g.fillStyle = col; g.fillRect(x - 120, 530 - h, 240, h); g.fillStyle = "#fff"; g.font = "900 96px 'Arial Black', Arial, sans-serif"; g.fillText(String(v), x, 520 - Math.max(0, h - 110), 220); g.font = "bold 46px Arial, sans-serif"; g.fillText(t, x, 610, 420); }
      g.fillStyle = "#fff"; g.font = "900 80px 'Arial Black', Arial, sans-serif"; g.fillText(":", 550, 380);
    });
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = tvFlight.cam(f).pos, threw = f >= K.wirft, look = f > K.wirft + 4 && f < K.haelfte + 14;
    // crew: hold an armful, throw it up, watch the sky, then the floor
    for (const [p, P, k] of [[this.ca, CA, 0], [this.cb, CB, 1]] as const) {
      const sw = S(K.wirft - 6, K.wirft + 3, f), arm = (s: number): V3 => (threw ? lerp3([P[0] + s * 0.16, 0.86, P[2] + 0.36], [P[0] + s * 0.28, 1.75 + 0.04 * Math.sin(f / 3 + k), P[2] + 0.2], sw) : [P[0] + s * 0.17, 0.86, P[2] + 0.36]);
      p.put(out, c, f, light, [P[0], 0.04 * Math.abs(hit(f, K.wirft, 6, 0.6)), P[2]], { expr: f < K.wirft - 6 ? "grin" : look ? "shock" : f < K.zufall ? "laugh" : "grin", tilt: threw ? -4 * S(K.wirft, K.wirft + 8, f) : 2, look: look ? 0 : k ? -0.4 : 0.3, facing: k ? -1 : 1 }, arm(-1), arm(1));
    }
    // presenter: mic, magnifier on "genau", shrug on "Zufall", coin
    const lensOn = f > K.genau - 8 && f < K.wirft - 2, shrug = f > K.zufall - 4 && f < K.wie - 2, coin = f >= K.wie - 6;
    const ml: V3 = lensOn ? [CART[0] - 0.25, 1.02 + 0.03 * Math.sin(f / 5), CART[2] + 0.12] : shrug ? [PRES[0] - 0.38, 1.2, PRES[2] + 0.12] : [PRES[0] - 0.22, 1.0, PRES[2] + 0.14];
    const mr: V3 = coin ? path([[K.wie - 6, [PRES[0] + 0.24, 1.0, PRES[2] + 0.16]], [COIN0, [PRES[0] + 0.3, 1.12, PRES[2] + 0.18]], [COIN0 + 4, [PRES[0] + 0.32, 1.22, PRES[2] + 0.18]], [K.muenze - 6, [PRES[0] + 0.3, 1.14, PRES[2] + 0.24]]], f) : shrug ? [PRES[0] + 0.38, 1.2, PRES[2] + 0.12] : [PRES[0] + 0.2, 1.26, PRES[2] + 0.2];
    const ex = lensOn ? "nervous" : f < K.wirft ? "grin" : look ? "shock" : f < K.zufall - 4 ? "laugh" : shrug ? "smile_closed" : "grin";
    this.pres.put(out, c, f, light, lensOn ? [PRES[0] + 0.45 * S(K.genau - 10, K.genau - 2, f), 0, PRES[2] - 0.1] : PRES, { expr: ex, tilt: shrug ? 6 * Math.sin(f / 6) : lensOn ? 9 : 2 * Math.sin(f / 9), look: lensOn ? 0.7 : look ? 0 : 0.3, facing: lensOn ? 1 : 0 }, ml, mr);
    this.glass.visible = lensOn; this.glass.position.set(ml[0] + 0.02, ml[1] + 0.2, ml[2] + 0.02); this.glass.rotation.set(-0.2, 0.3, 0.1);
    this.mic.visible = !coin; this.mic.position.set(mr[0], mr[1] + 0.04, mr[2]); this.mic.rotation.set(0.3, 0, -0.3);
    // camera operator
    this.op.put(out, c, f, light, [1.32, 0, 1.0], { expr: look ? "shock" : "neutral", tilt: 3, facing: -1, look: -0.6 }, [1.2, 1.26, 0.82], [1.32, 1.4, 0.72]);
    for (const [P, w] of [[PRES, 0.62], [CART, 0.7]] as const) contact(out, P[0], 0, P[2], w);
    FLY.forEach((s) => { const y = flyAt(s, f); if (f > s.t0 && s.b[1] < 0.1) contact(out, s.b[0], 0.003, s.b[2], 0.12 * clamp01((f - s.t0) / s.T) + (y.done ? 0.08 : 0)); });
    if (f > K.wirft - 2 && f < K.wirft + 6) for (const P of [CA, CB]) card(out, "whoosh" + (P === CA ? 0 : 1), 240, 140, (p) => { for (let i = 0; i < 3; i++) p.stroke([[20 + i * 12, 34 + i * 34], [220 - i * 36, 34 + i * 34]], 9, "#fffaf0"); }, P[0], 1.6, P[2] + 0.3, 0.3, false, -1.4);
    floorPool(out, -0.2, 0, -0.3, 3.0, "255,226,200", 0.3);
    return out;
  }
}
