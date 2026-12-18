// Place 1 and 9, the classroom: kids in lab coats nudge slice after slice off the plates while a counter on the wall races
// to 21.000; later three slices drop in front of them and two of three land on the butter.
// Room x -4..4, back wall z = -3.2. Front table x -2.1..2.1, z -0.95..-0.4, top 0.6; back table on a step behind it.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { ctex, rng } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import type { Outfit } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { LiveCanvas, RoomWorld, Stage, V3, clamp01, contact, floorPool, lerp3 } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { A, END, PSHOTS, at } from "./shots";
import { Puppet, S, hit } from "./puppet";
import { Crumbs, Splash } from "../toastprobe/toast";
import { Slab, heap, slab } from "./heap";

const TOP = 0.6, EDGE = -0.4, TW = 0.22, XS = [-1.56, -0.78, 0, 0.78, 1.56];
const K = { kids: at("Schulkinder", 1), push: at("schubsen"), num: at("einundzwanzigtausend"), toast: at("Toast", 1), plate: at("Teller", 1), sci: at("Wissenschaft"), kids2: at("Schulkinder", 2), two: at("zwei"), three: at("drei", 2), third: at("Toasts"), butter: at("Butter", 4) };
/** one slice per kid, again and again: at rest, nudged, over the edge, half a turn, on the floor */
const CYC = 30, OFFS = [4, 17, 9, 25, 13];
const REST = K.sci + 4;
const run = (k: number, f: number) => { const c = f + OFFS[k], t = c % CYC, n = Math.floor(c / CYC), stop = Math.floor((REST + OFFS[k]) / CYC); return n >= stop ? { t: 0, n: stop } : { t, n }; };
const slicePos = (k: number, t: number): { p: V3; r: number; on: number } => {
  const x = XS[k], push = clamp01((t - 5) / 7), z = -0.64 + 0.3 * push ** 1.3;
  if (t < 12) return { p: [x, TOP + 0.04, z], r: 0.18 * clamp01((t - 9) / 3), on: 0 };
  const u = clamp01((t - 12) / 9); return { p: [x + 0.03 * Math.sin(k * 5), TOP + 0.04 + (0.03 - TOP - 0.04) * u ** 1.7, -0.34 + 0.22 * u], r: 0.18 + (Math.PI - 0.18) * u, on: u >= 1 ? 1 : 0 };
};
/** the three test slices of the second visit: two on the butter, one dry */
const HERO = [{ x: -0.36, t: K.two - 3, up: false }, { x: 0.02, t: K.two + 8, up: false }, { x: 0.4, t: K.third - 4, up: true }];
const HZ = 0.62;
const heroPos = (i: number, f: number): { p: V3; r: number } => { const h = HERO[i], u = clamp01((f - h.t + 15) / 15); return { p: [h.x, 0.035 + 1.25 * (1 - u ** 1.8), HZ + (i - 1) * 0.03], r: h.up ? Math.PI * 2 * u : Math.PI * (0.1 + 0.9 * u) }; };

export const schoolFlight = flight([
  { f: 0, dur: 0, pos: [0.5, 0.86, 0.72], look: [0.02, 0.66, -0.62], toPos: [0.42, 0.84, 0.62], fov: 46, blur: 4 },
  { f: K.kids - 12, dur: 16, pos: [-0.7, 1.12, 2.25], look: [-0.05, 0.86, -1.1], toPos: [-0.4, 1.1, 2.0], fov: 50, blur: 2 },
  { f: K.num - 2, dur: 13, pos: [0.25, 1.35, 0.75], look: [0.12, 1.95, -3.1], toPos: [0.16, 1.4, 0.35], fov: 44, blur: 2.5 },
  { f: K.toast - 10, dur: 13, pos: [1.12, 0.78, 0.5], look: [0.78, 0.62, -0.5], toPos: [1.05, 0.66, 0.46], fov: 44, blur: 4 },
  { f: K.sci - 18, dur: 14, pos: [0.15, 0.42, 1.95], look: [0, 0.92, -1.1], toPos: [0.1, 0.5, 1.7], fov: 54, roll: -2, blur: 2 },
  { f: A.breakfast - 12, dur: 16, pos: [0.02, 1.12, 0.06], look: [0, TOP, -0.64], fov: 40, blur: 4 },
], A.breakfast + 12, []);
export const floorFlight = flight([
  { f: A.floor - 12, dur: 0, pos: [-0.35, 0.36, 2.35], look: [0, 0.72, -0.9], toPos: [-0.1, 0.46, 2.05], fov: 50, blur: 2.5 },
  { f: K.two - 22, dur: 14, pos: [0.3, 1.0, 1.75], look: [0.02, 0.42, 0.3], toPos: [0.2, 0.96, 1.6], fov: 46, blur: 3 },
  { f: K.third + 2, dur: 14, pos: [-0.02, 0.92, 1.42], look: [0.02, 0.05, HZ], toPos: [-0.1, 0.72, 1.26], fov: 46, blur: 3 },
], A.end + 12, HERO.map((h) => ({ f: h.t, k: 0.7 })));

const floorTex = () => ctex("trSchoolFloor", 1024, 1024, (g, r) => {
  const c = ["#c9a27c", "#bf9670", "#d0ab88", "#c49c76"];
  for (let y = 0; y < 8; y++) { const o = (y % 2) * 256; for (let x = -1; x < 2; x++) { g.fillStyle = c[(y * 3 + x + 4) % 4]; g.fillRect(x * 512 + o, y * 128, 512, 128); g.strokeStyle = "rgba(120,70,30,0.22)"; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const Y = y * 128 + 18 + r() * 92, X = x * 512 + o; g.beginPath(); g.moveTo(X + 10, Y); g.bezierCurveTo(X + 170, Y - 9, X + 330, Y + 9, X + 500, Y); g.stroke(); } g.fillStyle = "#8f6234"; g.fillRect(x * 512 + o, y * 128, 5, 128); } g.fillStyle = "#8f6234"; g.fillRect(0, y * 128, 1024, 5); }
});
const board = () => ctex("trBoard", 1400, 700, (g) => {
  g.fillStyle = "#2f6b58"; g.fillRect(0, 0, 1400, 700); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 6; i++) g.fillRect(120 + i * 210, 60 + (i % 3) * 70, 260, 420);
  g.strokeStyle = g.fillStyle = "#fbf7e8"; g.lineWidth = 12; g.lineCap = g.lineJoin = "round"; g.textAlign = "center"; g.font = "900 150px 'Comic Sans MS', 'Chalkboard SE', sans-serif"; g.fillText("TOAST-TEST", 700, 190);
  g.beginPath(); g.moveTo(120, 380); g.lineTo(430, 380); g.moveTo(170, 380); g.lineTo(170, 640); g.moveTo(390, 380); g.lineTo(390, 640); g.stroke();
  [[430, 350, 0.1], [520, 430, 0.9], [565, 530, 1.9], [575, 625, 3.14]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeRect(-55, -12, 110, 26); g.strokeStyle = "#ffd65a"; g.beginPath(); g.moveTo(-40, -22); g.lineTo(40, -22); g.stroke(); g.restore(); });
  g.font = "bold 92px 'Comic Sans MS', 'Chalkboard SE', sans-serif"; g.textAlign = "left"; g.fillText("1. schubsen", 760, 350); g.fillText("2. gucken", 760, 470); g.fillStyle = "#ffd65a"; g.fillText("3. aufessen?", 760, 590);
});
const kidArt = (n: number) => ctex("trArt" + n, 300, 360, (g) => {
  g.fillStyle = ["#fff8e8", "#eaf4ff", "#fff0f0"][n % 3]; g.fillRect(0, 0, 300, 360); g.lineCap = "round"; g.lineWidth = 11;
  const c = ["#e0603c", "#3f78c8", "#5fa85c", "#e8a52c", "#9a5cb8"][n % 5]; g.strokeStyle = g.fillStyle = c;
  if (n % 3 === 0) { g.beginPath(); g.roundRect(80, 90, 140, 150, 44); g.fill(); g.fillStyle = "#ffd23c"; g.fillRect(110, 130, 80, 70); } else if (n % 3 === 1) { g.beginPath(); g.arc(150, 120, 46, 0, 7); g.stroke(); g.beginPath(); g.moveTo(150, 168); g.lineTo(150, 270); g.lineTo(110, 330); g.moveTo(150, 270); g.lineTo(190, 330); g.moveTo(90, 200); g.lineTo(210, 200); g.stroke(); } else { g.beginPath(); g.arc(150, 150, 60, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { const a = i * 0.7; g.beginPath(); g.moveTo(150 + 78 * Math.cos(a), 150 + 78 * Math.sin(a)); g.lineTo(150 + 112 * Math.cos(a), 150 + 112 * Math.sin(a)); g.stroke(); } }
});
const COAT = "#f3f1ea";
const kid = (hair: string, jacket: string, hat = "hair", extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#4a5a8c", boots: "#c8503c", skin: "#ffffff", coat: COAT, hat, hair, hairline: 0.25, build: "kid", ...extra });
const FRONT = [kid("#c8703a", "#4f9be0", "hair", { glasses: "#2b3f86" }), kid("#3a2c3c", "#e8a52c"), kid("#6e4630", "#d8503c", "hair", { glasses: "#3a7a5c" }), kid("#e0b04a", "#5fa85c"), kid("#8a3a2c", "#9a5cb8", "beanie", { cap: "#d8503c", glasses: "#2b3f86" })];
const BACK = [kid("#2c2436", "#d8503c"), kid("#d08a3c", "#3f78c8", "hair", { glasses: "#3a2c3c" }), kid("#6e4630", "#5fa85c"), kid("#b85a34", "#e8a52c")];
const TEACH: Outfit = { jacket: "#b0506a", pants: "#3b3a5c", boots: "#2b2230", skin: "#ffffff", hat: "hair", hair: "#8a8296", hairline: 0.25, glasses: "#2a2230", dress: "#b0506a", buttons: "#f4e6c4" };

export class SchoolWorld extends RoomWorld {
  grade: GradeParams = { ky: [0.035, 0.125, 0.295, 0.57, 0.83, 0.955, 1], sat: [0.98, 1.04, 1.0], tintS: [0.028, -0.006], tintM: [-0.004, 0.004], tintH: [-0.012, 0.006], vig: [0.28, 0.36] };
  poolLook = { strength: 0.3, radius: 0.68, shade: [0.6, 0.62, 0.9] as V3, warm: [1.04, 1.0, 0.95] as V3 };
  private slices: THREE.Group[] = []; private pile: { m: THREE.Object3D; at: number }[] = []; private count: LiveCanvas; private kids: Puppet[]; private backs: Puppet[]; private teacher: Puppet;
  private hero: THREE.Group[] = []; private sp: Splash[] = []; private cr: Crumbs[] = []; private clip = new THREE.Group(); private hand: THREE.Mesh;
  constructor(private second = false) {
    super((id, f) => (id === 9 ? floorFlight : schoolFlight).cam(f), PSHOTS);
    this.ownLight = { lit: [1.5, 1.37, 1.15], shade: [0.46, 0.49, 0.76], lift: [0.03, 0.035, 0.08], charTint: [1, 1, 1], charShade: 1, charGrad: 0.03, sideTint: [0.94, 0.95, 1.03] };
    this.seedSun(1, -70, 46); this.seedSun(9, -70, 46);
    const b = new Batch(), n = new Batch(), R = this.root, c = (k: string, hex: string) => lam("tr" + k, () => ({ color: hex }));
    const M = { floor: lam("trFloorM", () => ({ map: floorTex() })), wall: c("Wall", "#f0d79a"), low: c("Low", "#7fb3c4"), wood: c("Wood", "#b88a62"), woodD: c("WoodD", "#8f5a30"), white: c("White", "#fbf7ee"), dark: c("Dark", "#3c3a4c"), red: c("Red", "#d8503c"), blue: c("Blue", "#3f78b8"), green: c("Green", "#5fa85c"), yel: c("Yel", "#f0b83c"), steel: c("Steel", "#b8c4cc"), step: c("Step", "#94705a") };
    const bx = (m: THREE.Material, lo: V3, hi: V3, to = b) => to.add(boxGeo(V(...lo), V(...hi), 0, true), m);
    n.add(quad(V(-4, 0, 3.4), V(4, 0, 3.4), V(4, 0, -3.2), V(-4, 0, -3.2), 5, 4.1), M.floor);
    const wall = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material) => n.add(quad(V(x0, y0, -3.2), V(x1, y0, -3.2), V(x1, y1, -3.2), V(x0, y1, -3.2)), m);
    wall(-4, 4, 0, 0.95, M.low); wall(-4, 4, 0.95, 3.6, M.wall); bx(M.wood, [-4, 0.93, -3.2], [4, 0.98, -3.15]);
    for (const s of [-1, 1]) { n.add(s < 0 ? quad(V(-4, 0, 3.4), V(-4, 0, -3.2), V(-4, 3.6, -3.2), V(-4, 3.6, 3.4)) : quad(V(4, 0, -3.2), V(4, 0, 3.4), V(4, 3.6, 3.4), V(4, 3.6, -3.2)), M.wall); }
    const pl = (t: THREE.Texture, w: number, h: number, p: V3, rz = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam("trPl" + t.uuid, () => ({ map: t }))); m.position.set(...p); m.rotation.z = rz; m.receiveShadow = true; R.add(m); return m; };
    // blackboard on the left, counter in the middle right, kids' drawings, bunting, clock
    pl(board(), 1.7, 0.85, [-1.25, 1.88, -3.13]); bx(M.woodD, [-2.15, 1.41, -3.19], [-0.35, 2.35, -3.15]); bx(M.wood, [-2.15, 1.38, -3.15], [-0.35, 1.42, -3.05]); bx(M.white, [-1.6, 1.42, -3.12], [-1.48, 1.44, -3.09]);
    bx(M.red, [-0.22, 1.5, -3.18], [1.36, 2.42, -3.08]); bx(M.yel, [-0.18, 1.54, -3.1], [1.32, 2.38, -3.07]); this.count = new LiveCanvas(R, 1080, 600, 1.42, 0.78, [0.57, 1.96, -3.05]);
    for (let i = 0; i < 5; i++) pl(kidArt(i), 0.3, 0.36, [1.72 + (i % 3) * 0.42, 1.98 - Math.floor(i / 3) * 0.48, -3.16], 0.06 * Math.sin(i * 4));
    for (let i = 0; i < 26; i++) { const u = i / 25, x = -3.2 + 6.4 * u, y = 2.92 - 0.2 * Math.sin(u * Math.PI * 3) ** 2, s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0, -0.2); const m = new THREE.ShapeGeometry(s); m.translate(x, y, -3.05); b.add(m, [M.red, M.yel, M.blue, M.green][i % 4]); }
    b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 30).rotateX(Math.PI / 2).translate(-2.55, 2.3, -3.17), M.dark); b.add(new THREE.CylinderGeometry(0.145, 0.145, 0.045, 30).rotateX(Math.PI / 2).translate(-2.55, 2.3, -3.165), M.white); this.hand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.12, 0.006).translate(0, 0.05, 0), M.dark); this.hand.position.set(-2.55, 2.3, -3.13); R.add(this.hand);
    // step with the back table, front table, stools
    bx(M.step, [-2.5, 0, -3.1], [2.5, 0.3, -1.75]); bx(M.wood, [-1.9, 0.85, -2.2], [1.9, 0.9, -1.8]); for (const x of [-1.8, 0, 1.74]) bx(M.woodD, [x, 0.3, -2.15], [x + 0.06, 0.85, -2.09]);
    bx(M.wood, [-2.1, TOP - 0.05, -0.98], [2.1, TOP, EDGE]); bx(M.woodD, [-2.1, TOP - 0.13, EDGE - 0.05], [2.1, TOP - 0.05, EDGE - 0.02]); for (const x of [-2.02, -0.42, 0.36, 1.94]) for (const z of [-0.94, -0.5]) bx(M.steel, [x, 0, z], [x + 0.045, TOP - 0.05, z + 0.045]);
    const plate = (x: number, y: number, z: number, m: THREE.Material) => { b.add(new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.105, 0.006], [0.15, 0.02], [0.152, 0.026], [0.1, 0.013], [0, 0.011]].map(([X, Y]) => new THREE.Vector2(X, Y)), 36).translate(x, y, z), lam("tkPlate", () => ({ color: "#ffffff", side: THREE.DoubleSide }))); b.add(new THREE.TorusGeometry(0.135, 0.005, 6, 36).rotateX(Math.PI / 2).translate(x, y + 0.021, z), m); };
    XS.forEach((x, i) => plate(x, TOP, -0.64, [M.blue, M.red, M.blue, M.green, M.yel][i]));
    const still: Slab[] = [];
    // stacks of waiting slices between the kids, jam-jar pencils
    for (const x of [-1.17, 0.39, 1.17]) for (let i = 0; i < 5; i++) still.push({ p: [x, TOP + 0.016 + i * 0.033, -0.8], r: [0, 0.5 * Math.sin(i * 3 + x), 0], w: TW * 0.9 });
    for (let i = 0; i < 4; i++) still.push({ p: [-1.2 + i * 0.8, 0.92, -1.95], w: TW * 0.9 });
    R.add(heap(still));
    b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 18).translate(-0.39, TOP + 0.05, -0.82), M.red); for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.007, 0.007, 0.17, 6).rotateZ(0.2 * (i - 1.5)).translate(-0.39 + 0.015 * (i - 1.5), TOP + 0.13, -0.82), [M.yel, M.blue, M.green, M.white][i]);
    // pile on the floor: grows on the first visit, is all there on the second (and leaves the middle free)
    const q = rng(41), N = second ? 62 : 46, lot: Slab[] = [];
    for (let i = 0; i < N; i++) {
      let x = -2.0 + 4.0 * q(), z = -0.16 + 1.0 * q() ** 1.5; if (second && Math.abs(x) < 0.75 && z > 0.2) { x = (x < 0 ? -1 : 1) * (0.85 + 1.1 * q()); }
      const down = q() < 0.62; lot.push({ p: [x, 0.025 + 0.02 * q(), z], r: [down ? Math.PI + 0.12 * (q() - 0.5) : 0.12 * (q() - 0.5), q() * 6.28, 0.16 * (q() - 0.5)], w: TW });
    }
    const G = second ? N : 3; for (let i = 0; i < N; i += G) { const m = heap(lot.slice(i, i + G)); R.add(m); this.pile.push({ m, at: second ? -1 : 6 + i * 3 }); }
    for (let k = 0; k < 5; k++) { const m = slab(TW); R.add(m); this.slices.push(m); }
    if (second) for (let i = 0; i < 3; i++) { const m = slab(0.3); R.add(m); this.hero.push(m); this.sp.push(new Splash(R, 0.3, 5 + i)); this.cr.push(new Crumbs(R, 18, 11 + i, 0.005)); }
    // the teacher's clipboard
    const cb = new Batch(); cb.add(boxGeo(V(-0.13, -0.17, -0.008), V(0.13, 0.17, 0.004)), M.woodD); cb.add(boxGeo(V(-0.11, -0.15, 0.004), V(0.11, 0.13, 0.008)), M.white); cb.add(boxGeo(V(-0.04, 0.13, 0.004), V(0.04, 0.17, 0.016)), M.steel); cb.build(this.clip); R.add(this.clip);
    this.kids = FRONT.map((o, i) => new Puppet(R, "kid" + i, o, 3 + i, 0.86, "#8d8a94")); this.backs = BACK.map((o, i) => new Puppet(R, "bk" + i, o, 12 + i, 0.86, "#8d8a94")); this.teacher = new Puppet(R, "teach", TEACH, 31, 1, "#5c2c3c");
    addLamp(R, [-1.5, 2.6, -1.0], { power: 1.0, reach: 4, bulb: 0, halo: 0, color: "#fff0d0" }); addLamp(R, [1.5, 2.6, -1.6], { power: 1.0, reach: 4, bulb: 0, halo: 0, color: "#fff0d0" });
    n.build(R, false); b.build(R);
  }
  protected tick(_id: number, f: number) {
    this.slices.forEach((m, k) => { const s = slicePos(k, this.second ? 0 : run(k, f).t), q = s.on ? Math.exp(-(run(k, f).t - 21) / 2) : 0; m.position.set(...s.p); m.rotation.set(s.r, 0.1 * Math.sin(k * 3), 0); m.scale.set(TW * (1 + 0.14 * q), TW * (1 - 0.35 * q), TW * (1 + 0.14 * q)); });
    this.pile.forEach(({ m, at: t }) => { m.visible = f >= t; });
    this.hand.rotation.z = -f / 9;
    const v = this.second ? 21000 : Math.round(21000 * clamp01((f - K.num + 4) / 24) ** 1.6), j = !this.second && f > K.num - 4 && f < K.num + 22;
    this.count.redraw("c" + v, (g) => {
      g.fillStyle = "#22284a"; g.fillRect(0, 0, 1080, 600); g.textAlign = "center"; g.fillStyle = "#ffd65a"; g.font = "900 104px 'Arial Black', Arial, sans-serif"; g.fillText("GEFALLEN", 540, 134, 980);
      const s = String(v).padStart(5, "0"); [...s].forEach((d, i) => { const x = 62 + i * 190 + (i > 1 ? 26 : 0); g.fillStyle = "#f7f3ea"; g.beginPath(); g.roundRect(x, 196, 172, 320, 22); g.fill(); g.fillStyle = "#1c2140"; g.font = "900 250px 'Arial Black', Arial, sans-serif"; g.fillText(d, x + 86, 446 + (j ? 16 * Math.sin(f * 2 + i * 2) : 0), 160); g.fillStyle = "rgba(28,33,64,0.25)"; g.fillRect(x, 352, 172, 6); }); g.fillStyle = "#ffd65a"; g.beginPath(); g.arc(451, 506, 14, 0, 7); g.fill();
    });
    this.hero.forEach((m, i) => { const h = HERO[i], s = heroPos(i, f), t = f - h.t, q = t >= 0 ? Math.exp(-t / 3) : 0; m.position.set(s.p[0], s.p[1] + (t >= 0 ? 0.05 * Math.max(0, Math.sin(t / 2.4)) * Math.exp(-t / 4) : 0), s.p[2]); m.rotation.set(s.r, 0.2 * (i - 1), 0); m.scale.set(0.3 * (1 + 0.1 * q), 0.3 * (1 - 0.3 * q), 0.3 * (1 + 0.1 * q)); m.visible = t > -15; this.sp[i].set(h.up ? -1 : t, [h.x, 0.004, HZ + (i - 1) * 0.03]); this.cr[i].set(t, [h.x, 0.05, HZ], 0); });
  }
  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, two = id === 9, c = (two ? floorFlight : schoolFlight).cam(f).pos, yay = !two && f > K.sci - 8;
    XS.forEach((x, k) => {
      const { t } = run(k, f), a: V3 = [x, yay ? 0.07 * Math.abs(Math.sin((f + k * 4) / 4)) : 0, -1.2], s = slicePos(k, t).p, back: V3 = [x + 0.12, TOP + 0.1, -0.92];
      if (two) { const peek = S(A.floor + 2 + k * 2, A.floor + 14 + k * 2, f), won = f > K.third; this.kids[k].put(out, c, f, light, [x, -0.06 * (1 - peek) + (won ? 0.06 * Math.abs(Math.sin((f + k * 5) / 4)) : 0), -1.2], { expr: f < K.two - 14 ? (["nervous", "grin", "smile", "nervous", "grin"] as const)[k] : f < K.third + 4 ? "shock" : "laugh", tilt: 7 * Math.sin(k * 2.1) * peek, look: -x * 0.5 }, [x - 0.17, won ? 0.95 + 0.1 * Math.sin(f / 2 + k) : TOP + 0.02, -0.9], [x + 0.17, won ? 0.95 + 0.1 * Math.sin(f / 2 + k + 2) : TOP + 0.02, -0.9]); return; }
      const hand: V3 = t < 5 ? lerp3(back, [x, TOP + 0.07, -0.8], t / 5) : t < 14 ? [x, TOP + 0.07, Math.min(-0.5, s[2] - 0.15)] : lerp3([x, TOP + 0.07, -0.5], back, S(14, 22, t));
      this.kids[k].put(out, c, f, light, a, { expr: yay ? "laugh" : t > 11 && t < 24 ? "laugh" : "grin", tilt: yay ? 5 * Math.sin(f / 3 + k) : 4 * Math.sin((t / CYC) * 6.28), look: yay ? 0 : 0.2 }, yay ? [x - 0.25, 1.12 + 0.07 * Math.sin(f / 2 + k), -1.1] : [x - 0.2, TOP + 0.03, -0.88], yay ? [x + 0.25, 1.12 + 0.07 * Math.sin(f / 2 + k + 2), -1.1] : hand, undefined, yay ? undefined : [0.1, -0.02, 0]);
    });
    this.backs.forEach((p, i) => { const x = -1.2 + i * 0.8, h = Math.abs(Math.sin((f + i * 6) / 5)); p.put(out, c, f, light, [x, 0.3 + 0.05 * h, -2.4], { expr: (["laugh", "grin", "shock", "laugh"] as const)[(i + (two ? 1 : 0)) % 4], tilt: 4 * Math.sin(f / 6 + i), noShadow: true }, [x - 0.17, 1.0 + 0.16 * h, -2.2], [x + 0.17, 1.0 + 0.16 * (1 - h), -2.2]); });
    const tx = two ? 1.98 : 2.3, th: V3 = [tx - 0.24, 1.02 + 0.012 * Math.sin(f / 3), -0.82]; this.clip.position.set(th[0] + 0.06, th[1] + 0.1, th[2] + 0.02); this.clip.rotation.set(-0.35, -0.3, 0.1);
    this.teacher.put(out, c, f, light, [tx, 0, -1.2], { expr: two ? "dazed" : f < K.sci ? "nervous" : "relief_open", tilt: 3 * Math.sin(f / 8), facing: -1, look: -0.7 }, th, [tx + 0.04 + 0.03 * Math.sin(f / 1.8), 1.12, -0.82]);
    floorPool(out, -0.4, 0, 0.6, 2.8, "255,236,190", 0.28);
    if (!two) XS.forEach((x, k) => { const t = run(k, f).t; if (t > 11) contact(out, x, 0.03, -0.12, 0.3 * clamp01((t - 11) / 9)); });
    return out;
  }
}
void hit; void NOINK; void END;
