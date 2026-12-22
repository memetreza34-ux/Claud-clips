// The catcher's yard outside the city: "Denn eine tote Ratte bringt genau einen Cent. Eine lebende Ratte aber macht neue
// Ratten, und jede hat einen neuen Schwanz. Vor der Stadt findet man sogar ganze Rattenfarmen."
// He holds up a dead rat = one coin. Next to him a cage with a live, tailless rat: plopp, babies, each with a tail and
// a coin over it. Then the camera rises: rows of cages in front of the rice fields.
// Yard y = 0, hut at the back left, fields from z = -9 on; the small table with the cage at x 0.85.
import { beam, Dust } from "../../lib/atmos";
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, type Kit } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import type { Pen } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { RoomWorld, Stage, V3, card, clamp01, contact, floorPool } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { Puppet, S, hit } from "./wpuppet";
import { A, PSHOTS, at, CUT_FRAMES } from "./shots";
import { CATCHER, coin, rat, rnd, rsDraw, runPh } from "./cast";
import { BLOOM, DAY, GRADE_OUT, INK, POOL_OUT, ph, sackGeo, tailGeo } from "./look";
import { NOINK, type InkOptions } from "../pigeon/ink";

const K = { denn: at("Denn"), tote: at("tote", 2), cent: at("Cent", 2), lebende: at("lebende"), neue: at("neue"), jede: at("jede", 2), schwanz: at("Schwanz", 4), vor: at("Vor"), farmen: at("Rattenfarmen") };
const ME: V3 = [-0.35, 0, -0.3], CAGE: V3 = [0.85, 0.42, -0.2], BABIES = 6;
const babyAt = (i: number): V3 => [CAGE[0] - 0.22 + (i % 3) * 0.2, CAGE[1] + 0.02, CAGE[2] + 0.12 - Math.floor(i / 3) * 0.14];

export const farmFlight = flight([
  { f: A.farm - 14, dur: 0, pos: [-0.25, 1.3, 2.0], look: [-0.45, 0.95, -0.3], toPos: [-0.27, 1.28, 1.75], fov: 46, blur: 3 },
  { f: K.lebende - 6, dur: 12, pos: [1.05, 0.95, 1.15], look: [CAGE[0], CAGE[1] + 0.15, CAGE[2]], toPos: [1.0, 0.92, 1.0], fov: 42, blur: 4 },
  { f: K.jede - 4, dur: 12, pos: [0.55, 1.15, 1.6], look: [0.4, 0.7, -0.3], toPos: [0.5, 1.2, 1.75], fov: 46, blur: 3 },
  { f: K.vor - 6, dur: 22, pos: [0.4, 3.6, 4.6], look: [0, 0.2, -4.5], toPos: [0.45, 4.3, 5.6], fov: 50, blur: 1 },
], A.ende + 14, [{ f: K.neue, k: 0.4 }], CUT_FRAMES);

const dirt = () => ctex("fmDirt", 1024, 1024, (g, r) => { g.fillStyle = "#8c7a5c"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,80,40,0.15)" : "rgba(255,240,200,0.12)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 5 + r() * 16, 3 + r() * 8, r() * 3, 0, 7); g.fill(); } });
/** a feathered palm frond and a broad banana leaf, painted on transparent canvases (cut out with alphaTest) */
const frondT = () => ctex("fmFrond", 128, 512, (g) => { g.clearRect(0, 0, 128, 512); g.strokeStyle = "#3e6a2e"; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke();
  for (let y = 16; y < 500; y += 11) { const L = 58 * Math.sin((Math.PI * y) / 512) + 6; for (const sd of [-1, 1]) { g.strokeStyle = (y / 11) % 2 ? "#5a8a3a" : "#6e9e44"; g.lineWidth = 6; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + sd * L * 0.6, y + 6, 64 + sd * L, y + 22); g.stroke(); } } });
const leafT = () => ctex("fmLeaf", 256, 512, (g) => { g.clearRect(0, 0, 256, 512); g.fillStyle = "#5e8c3a"; g.beginPath(); g.moveTo(128, 0); g.bezierCurveTo(250, 80, 250, 420, 128, 512); g.bezierCurveTo(6, 420, 6, 80, 128, 0); g.fill();
  g.fillStyle = "#6e9e46"; g.beginPath(); g.moveTo(128, 0); g.bezierCurveTo(250, 80, 250, 420, 128, 512); g.fill(); g.strokeStyle = "#c8d88a"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 512); g.stroke();
  g.strokeStyle = "rgba(40,70,30,0.35)"; g.lineWidth = 2; for (let y = 30; y < 500; y += 18) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(128, y); g.lineTo(128 + sd * 110, y + 30); g.stroke(); }
  g.clearRect(200, 150, 60, 8); g.clearRect(0, 300, 50, 6); g.clearRect(210, 360, 50, 7); });
const rice = () => ctex("fmRice2", 1024, 1024, (g, r) => {
  // paddies of different ages between earth dykes: young bright green, ripe yellow-green, flooded ones with seedling rows
  g.fillStyle = "#7a6a44"; g.fillRect(0, 0, 1024, 1024);
  const cols = [[0, 300], [312, 640], [652, 1024]], rows = [[0, 180], [192, 420], [432, 620], [632, 840], [852, 1024]];
  rows.forEach(([y0, y1], ri) => cols.forEach(([x0, x1], ci) => {
    const k = (ri * 3 + ci * 2) % 5, w = x1 - x0 - 8, h = y1 - y0 - 8, X = x0 + 4, Y = y0 + 4;
    if (k === 0) { g.fillStyle = "#8ab0b4"; g.fillRect(X, Y, w, h); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(X, Y + h * 0.2, w, h * 0.12); for (let y = Y + 6; y < Y + h; y += 10) for (let x = X + 4; x < X + w; x += 9) { g.fillStyle = "#5a8a3a"; g.fillRect(x, y, 3, 5); } }
    else { g.fillStyle = ["#6a9a3e", "#7aa844", "#9aac4a", "#5e8c38"][k - 1]; g.fillRect(X, Y, w, h); for (let n = 0; n < w * h / 60; n++) { g.fillStyle = ["#4e7a2e", "#8ab84e", "#6a9a3e", "#a8b858"][Math.floor(r() * 4)]; g.fillRect(X + r() * w, Y + r() * h, 2, 6); } }
  }));
});
const thatch = () => ctex("fmThatch", 512, 512, (g) => { g.fillStyle = "#b8975a"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(120,80,30,0.45)"; g.lineWidth = 4; for (let x = 0; x < 512; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, 512); g.stroke(); } });
const equals = (p: Pen) => { const g = p.g; g.fillStyle = "#fffaf0"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 10; for (const y of [70, 150]) { g.beginPath(); g.rect(30, y, 196, 40); g.fill(); g.stroke(); } };
const plop = (p: Pen) => { const g = p.g; g.strokeStyle = "#ffd23c"; g.lineWidth = 10; g.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(128 + 50 * Math.cos(a), 128 + 50 * Math.sin(a)); g.lineTo(128 + 100 * Math.cos(a), 128 + 100 * Math.sin(a)); g.stroke(); } };

export class FarmWorld extends RoomWorld {
  grade: GradeParams = GRADE_OUT; ink: InkOptions = INK; bloom = BLOOM; poolLook = POOL_OUT;
  private me: Puppet;
  private motes: Dust;
  protected tick(_id: number, f: number) { this.motes.tick(f); }
  constructor(kit: Kit) {
    super((_id, f) => farmFlight.cam(f), PSHOTS);
    // whale look: room light presets instead of ownLight
    this.addSkyDome({ showSun: false, clouds: true, fogNear: 16, fogFar: 85 });
    this.seedSun(6, 70, 30);
    // polish: pollen in the warm air, blue haze over the far paddies and tree lines, film grain
    this.motes = new Dust(this.root, [0, 0, 0], [0, 0, 0], 0, [1, 1, 1], 0, 0);
    this.atmos = { haze: [0.7, 0.74, 0.8], near: 9, far: 55, max: 0.32, grain: 0.025 };
    const b = new Batch(), R = this.root, c = (k: string, hex: string, o: THREE.MeshLambertMaterialParameters = {}) => lam("fm" + k, () => ({ color: hex, ...o })), bx = (m: THREE.Material, lo: V3, hi: V3) => b.add(boxGeo(V(...lo), V(...hi)), m);
    const M = { bar: c("Bar", "#4a3422"), bamboo: c("Bamboo", "#b0924e"), wood: c("Wood", "#5e3e26"), woodL: c("WoodL", "#8a6440"), leaf: c("Leaf", "#4a6a3a"), leafL: c("LeafL", "#6a8a44"), mount: c("Mount", "#5a9a8a"), wicker: c("Wicker", "#b89458", { side: THREE.DoubleSide }), jar: c("Jar", "#5a4a3a"), sack: c("Sack", "#a88a5a"), straw: c("Straw", "#c8a860"), pink: c("Pink", "#e88a96") };
    b.add(quad(V(-8, 0, 4), V(8, 0, 4), V(8, 0, -9), V(-8, 0, -9), 4, 3), lam("fmDirtM", () => ({ map: dirt() })));
    b.add(quad(V(-30, -0.02, -9), V(30, -0.02, -9), V(30, -0.02, -60), V(-30, -0.02, -60), 3, 3), lam("fmRiceM", () => ({ map: rice() })));
    // hut
    bx(lam("fmHutW", () => ({ map: ctex("fmHutT", 512, 256, (g, r) => { g.fillStyle = "#8a6a44"; g.fillRect(0, 0, 512, 256); for (let x = 0; x < 512; x += 18) { g.fillStyle = `rgba(60,40,20,${0.2 + r() * 0.2})`; g.fillRect(x, 0, 3, 256); } g.fillStyle = "#2a2026"; g.fillRect(200, 60, 110, 196); g.fillStyle = "#3a2a22"; g.fillRect(60, 70, 70, 60); g.fillRect(380, 70, 70, 60); }) })), [-4.2, 0, -4.6], [-2.4, 1.9, -3.2]); for (const x of [-4.3, -2.3]) bx(M.wood, [x - 0.05, 0, -3.15], [x + 0.05, 1.9, -3.05]); b.add(new THREE.ConeGeometry(1.6, 1.3, 4).rotateY(Math.PI / 4).translate(-3.3, 2.5, -3.9), lam("fmThatchM", () => ({ map: thatch() })));
    // bamboo fence along the back of the yard
    for (let x = -7.5; x < 7.5; x += 0.18) bx(M.bamboo, [x, 0, -8.8], [x + 0.08, 0.9 + 0.1 * Math.sin(x * 3) + 0.08 * rnd(Math.round(x * 10), 9), -8.72]);
    bx(M.bamboo, [-7.5, 0.6, -8.84], [7.5, 0.66, -8.7]);
    // palms and far mountains
    for (const [x, z] of [[-5.5, -6], [4.8, -7], [6.5, -3]]) { bx(M.wood, [x - 0.06, 0, z - 0.06], [x + 0.06, 3.2, z + 0.06]); for (let i = 0; i < 6; i++) b.add(new THREE.ConeGeometry(0.18, 1.4, 6).rotateZ(Math.PI / 2.4).rotateY((i * Math.PI) / 3).translate(x, 3.1, z), M.leaf); }
    const hillT = (l: number) => ctex(`fmHill${l}`, 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, ["#6a8a74", "#8aa6a2", "#a8bcc0"][l]); gr.addColorStop(1, ["#a8bab0", "#b8c8c8", "#c8d4d8"][l]); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); });
    for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const hr = 6 + 4 * rnd(i + l * 9, 1), m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12).scale(hr, hr * (1.4 + 0.8 * rnd(i + l * 9, 2)), hr).translate(-110 + i * 26 + l * 9 + 8 * rnd(i, l), -2, -120 - l * 30), new THREE.MeshBasicMaterial({ map: hillT(l), fog: false })); m.layers.set(NOINK); R.add(m); }
    const FROND = lam("fmFrondM", () => ({ map: frondT(), alphaTest: 0.5, side: THREE.DoubleSide })), LEAF = lam("fmLeafM", () => ({ map: leafT(), alphaTest: 0.5, side: THREE.DoubleSide }));
    /** a long leaf bent down along its length: starts at the origin, goes out along +x, droops by `droop` */
    const frond = (len: number, droop: number, wd = 0.45) => { const g = new THREE.PlaneGeometry(wd, len, 1, 8).rotateX(-Math.PI / 2).translate(0, 0, -len / 2).rotateY(Math.PI / 2), pa = g.attributes.position;
      for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), t = x / len; pa.setY(i, 0.35 * len * t - droop * t * t * len * 0.8); } g.computeVertexNormals(); return g; };
    // tree lines between the paddies: bamboo clumps and areca palms, and a far village roof or two
    for (let i = 0; i < 26; i++) { const z = [-18, -28, -40][i % 3], x = -26 + (i * 52 / 26) + 3 * rnd(i, 90), hh = 2.2 + 2 * rnd(i, 91);
      if (i % 2) { b.add(new THREE.CylinderGeometry(0.06, 0.08, hh, 6).translate(x, hh / 2, z), M.wood); for (let k = 0; k < 8; k++) b.add(frond(1.6, 0.9 + 0.5 * (k % 2)).rotateY((k / 8) * 6.283 + i).translate(x, hh, z), FROND); }
      else for (let k = 0; k < 4; k++) b.add(new THREE.IcosahedronGeometry(0.8 + 0.4 * rnd(i, 92 + k), 1).scale(0.7, 1.6, 0.7).translate(x + 0.6 * (k - 1.5), 1.1 + 0.4 * k % 2, z), k % 2 ? M.leaf : M.leafL); }
    for (const [x, z] of [[-9, -34], [12, -38]] as const) { bx(c("FarWall", "#c8b898"), [x - 1.2, 0, z - 0.8], [x + 1.2, 1.4, z + 0.8]); b.add(new THREE.ConeGeometry(1.9, 1.2, 4).rotateY(Math.PI / 4).scale(1, 1, 0.6).translate(x, 2.0, z), c("FarRoof", "#8a5a3a")); }
    // the yard: a water jar, rice sacks, a drying rack with conical hats, a firewood stack, buckets of tails, banana plants
    ph(b, kit, "ceramic_pot", -2.0, 0, -0.9, { h: 0.6 }, 0.4); ph(b, kit, "ceramic_vase_03", -2.35, 0, -0.55, { h: 0.7 }, 1.2); ph(b, kit, "wooden_bucket_02", -1.7, 0, -0.45, { w: 0.36 }, 2);
    ph(b, kit, "wooden_stool_02", 1.1, 0, -0.6, { h: 0.38 }, 0.7);
    { const cr = ph(b, kit, "wooden_crate_02", 2.5, 0, -0.9, { w: 0.55 }, 0.2); if (cr) ph(b, kit, "wooden_crate_01", 2.5, cr.max.y, -0.9, { w: 0.48 }, -0.15); ph(b, kit, "wicker_basket_02", 2.0, 0, -1.4, { w: 0.5 }, 1); }
    for (let i = 0; i < 4; i++) b.add(sackGeo(1.0).translate(1.7 + 0.35 * (i % 2), 0.32 * Math.floor(i / 2), 0.3 - 0.4 * (i % 2)), M.sack);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - (r % 2); i++) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8).rotateX(Math.PI / 2).translate(-3.9 + i * 0.13 + (r % 2) * 0.065, 0.06 + r * 0.11, -2.2), M.woodL);
    for (let k = 0; k < 2; k++) { const x = 0.15 + 0.4 * k, z = 0.55; ph(b, kit, k ? "wicker_basket_02" : "wicker_basket_01", x, 0, z, { w: 0.42 }, k * 2); for (let i = 0; i < 7; i++) b.add(tailGeo(0.2, 500 + k * 9 + i, 0.4, 0.01).translate(x + 0.05 * Math.cos(i), 0.12, z + 0.05 * Math.sin(i)), M.pink); }
    for (const [x, z] of [[-4.8, -1.2], [3.8, -1.6], [2.6, -6]] as const) { b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8).translate(x, 0.8, z), M.leafL); for (let i = 0; i < 7; i++) b.add(frond(1.3, 0.55 + 0.3 * (i % 3), 0.5).rotateY((i * 6.283) / 7 + x).translate(x, 1.45 + 0.08 * (i % 2), z), LEAF); }
    // straw on the ground, a few chicken feathers and leaves
    for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.02), M.straw); m.rotation.set(-Math.PI / 2, 0, rnd(i, 3) * 6); m.position.set(-3 + 6 * rnd(i, 4), 0.004, 1.5 - 5 * rnd(i, 5)); m.layers.set(NOINK); R.add(m); }
    // the small table and the cage; rows of cages behind
    bx(M.wood, [CAGE[0] - 0.4, CAGE[1] - 0.04, CAGE[2] - 0.3], [CAGE[0] + 0.4, CAGE[1], CAGE[2] + 0.3]); for (const [dx, dz] of [[-0.36, -0.26], [0.32, -0.26], [-0.36, 0.22], [0.32, 0.22]]) bx(M.wood, [CAGE[0] + dx, 0, CAGE[2] + dz], [CAGE[0] + dx + 0.04, CAGE[1] - 0.04, CAGE[2] + dz + 0.04]);
    // a rat hutch: a dark wooden tray on short feet, thin bars all round and over the top, a woven bamboo back wall,
    // a plank lid over the back third, a little front door with a latch, straw and a water dish inside
    const weave = lam("fmWeave", () => ({ map: ctex("fmWeaveT", 256, 256, (g) => { g.fillStyle = "#5a3e22"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 12) { g.fillStyle = ["#b08c50", "#a07e46", "#bc9a5c"][(x / 12) % 3]; g.fillRect(x + 1, 0, 10, 256); g.fillStyle = "rgba(255,240,200,0.18)"; g.fillRect(x + 2, 0, 2, 256); g.fillStyle = "rgba(40,24,10,0.25)"; for (let y = (x * 7) % 40; y < 256; y += 48) g.fillRect(x + 1, y, 10, 2); } for (const y of [40, 128, 216]) { g.fillStyle = "#6a4a28"; g.fillRect(0, y, 256, 9); g.fillStyle = "rgba(255,230,180,0.2)"; g.fillRect(0, y + 1, 256, 2); } }), side: THREE.DoubleSide }));
    const cage = (x: number, y0: number, z: number, w: number, h: number, d: number, feet = true) => {
      const y = feet ? y0 + 0.09 : y0 - 0.05;
      if (feet) for (const dx of [0.03, w - 0.03]) for (const dz of [0.03, d - 0.03]) bx(M.wood, [x + dx - 0.02, y0, z + dz - 0.02], [x + dx + 0.02, y, z + dz + 0.02]);
      bx(M.wood, [x - 0.02, y, z - 0.02], [x + w + 0.02, y + 0.045, z + d + 0.02]); bx(c("StrawF", "#b89a58"), [x + 0.01, y + 0.045, z + 0.01], [x + w - 0.01, y + 0.06, z + d - 0.01]);
      for (const dx of [0, w]) for (const dz of [0, d]) bx(M.bamboo, [x + dx - 0.014, y, z + dz - 0.014], [x + dx + 0.014, y + h, z + dz + 0.014]);
      for (let i = 1; i < 9; i++) bx(M.bar, [x + (w * i) / 9 - 0.005, y, z + d - 0.005], [x + (w * i) / 9 + 0.005, y + h, z + d + 0.005]);
      for (let i = 1; i < 6; i++) for (const xx of [x, x + w]) bx(M.bar, [xx - 0.005, y, z + (d * i) / 6 - 0.005], [xx + 0.005, y + h, z + (d * i) / 6 + 0.005]);
      for (let i = 1; i < 9; i++) bx(M.bar, [x + (w * i) / 9 - 0.004, y + h - 0.004, z + 0.36 * d], [x + (w * i) / 9 + 0.004, y + h + 0.004, z + d]);
      for (const yy of [y + h * 0.5, y + h]) bx(M.bamboo, [x, yy - 0.012, z + d - 0.012], [x + w, yy + 0.012, z + d + 0.012]);
      for (const xx of [x, x + w]) bx(M.bamboo, [xx - 0.012, y + h - 0.012, z], [xx + 0.012, y + h + 0.012, z + d]);
      b.add(quad(V(x, y, z + 0.005), V(x + w, y, z + 0.005), V(x + w, y + h, z + 0.005), V(x, y + h, z + 0.005), w / 0.5, h / 0.5), weave);
      bx(M.woodL, [x - 0.05, y + h + 0.012, z - 0.06], [x + w + 0.05, y + h + 0.04, z + 0.38 * d]);
      const dx0 = x + w * 0.58, dw = w * 0.3; if (feet) for (const [a, bb] of [[[dx0, y + 0.06, z + d + 0.006], [dx0 + dw, y + 0.08, z + d + 0.016]], [[dx0, y + h * 0.7, z + d + 0.006], [dx0 + dw, y + h * 0.7 + 0.02, z + d + 0.016]], [[dx0, y + 0.06, z + d + 0.006], [dx0 + 0.02, y + h * 0.7, z + d + 0.016]], [[dx0 + dw - 0.02, y + 0.06, z + d + 0.006], [dx0 + dw, y + h * 0.7, z + d + 0.016]]] as const) bx(M.woodL, a as unknown as V3, bb as unknown as V3);
      if (feet) b.add(new THREE.SphereGeometry(0.012, 8, 6).translate(dx0 + dw - 0.04, y + h * 0.4, z + d + 0.02), c("Latch", "#b08a3a"));
      b.add(new THREE.CylinderGeometry(0.05, 0.04, 0.025, 14).translate(x + 0.12, y + 0.075, z + 0.5 * d), c("Dish", "#8a7a6a"));
    };
    cage(CAGE[0] - 0.34, CAGE[1], CAGE[2] - 0.22, 0.68, 0.42, 0.44, false);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) cage(-3.2 + i * 1.1, 0, -2.2 - r * 1.5, 0.8, 0.55, 0.6);
    
    b.build(R);
    this.me = new Puppet(R, "catcher", CATCHER, 11, 1, "#2a2230", rsDraw(CATCHER, "catcher"), 0.62, true);
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, cam = farmFlight.cam(f).pos;
    const holdDead = f < K.lebende - 4, grin = f >= K.jede;
    const hand: V3 = [ME[0] - 0.3, 1.1 + 0.02 * Math.sin(f / 6), ME[2] + 0.3];
    this.me.put(out, cam, f, light, ME, { expr: grin ? "grin" : holdDead ? "neutral" : "smile_closed", facing: holdDead ? 0 : 1, look: holdDead ? 0 : 0.5, tilt: grin ? 3 * Math.sin(f / 6) : 0 }, holdDead ? hand : null, grin ? [ME[0] + 0.35, 1.25, ME[2] + 0.2] : null);
    contact(out, ME[0], 0, ME[2], 0.7);
    if (holdDead) {
      rat(out, hand[0], hand[1] - 0.3, hand[2] + 0.04, 0.42, { dead: true, tail: false });
      if (f >= K.cent - 4) { const k = clamp01((f - K.cent + 4) / 5); card(out, "eq", 256, 256, equals, hand[0] + 0.45, hand[1] - 0.1, hand[2] + 0.1, 0.22 * k); card(out, "coin1", 256, 256, coin, hand[0] + 0.8, hand[1] - 0.1, hand[2] + 0.1, 0.32 * k, false, 0.2 * Math.sin(f / 3)); }
    }
    // the live mother rat (no tail) in the cage, then the babies
    rat(out, CAGE[0] + 0.05, CAGE[1] + 0.01, CAGE[2] - 0.05, 0.36, { tail: false, dir: -1, look: f >= K.lebende && f < K.neue });
    contact(out, CAGE[0], CAGE[1], CAGE[2], 0.4);
    for (let i = 0; i < BABIES; i++) {
      const t0 = K.neue - 2 + i * 3; if (f < t0) continue;
      const b = babyAt(i), k = clamp01((f - t0) / 4), wig = 0.02 * Math.sin(f / 2 + i);
      rat(out, b[0], b[1] + 0.03 * hit(f, t0, 3, 1), b[2], 0.2 * (0.6 + 0.4 * k), { dir: i % 2 ? 1 : -1, run: f >= K.jede ? runPh(f + i, 3) : 0 });
      if (f < t0 + 6) card(out, "plop", 256, 256, plop, b[0], b[1] + 0.12, b[2] + 0.02, 0.22, true);
      if (f >= K.schwanz - 6 + i * 2) card(out, "coinS", 256, 256, coin, b[0], b[1] + 0.25 + wig, b[2] + 0.02, 0.1);
    }
    // the farm: rats in every cage
    if (f >= K.vor - 10) for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = -3.2 + i * 1.1 + 0.25 + j * 0.35, z = -2.2 - r * 1.5 + 0.3; rat(out, x, 0.16, z, 0.36, { tail: rnd(r * 6 + i, j) < 0.6, dir: j ? 1 : -1, run: runPh(f + i + j * 2, 4) }); }
    return out;
  }
}
