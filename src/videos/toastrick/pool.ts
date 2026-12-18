// Place 6, the pool: "Stell dir vor, du machst einen Salto vom Beckenrand" - you stand on the low edge, swing the arms,
// jump on "Salto", are upside down exactly on "Hälfte" (the same yellow turn arrow as the book), and on "Wasser" the
// water is already there: head first in, legs sticking out, the lifeguard blows the whistle.
// Deck x < 0 (y = 0), water x 0..4.4 (surface y = WY), back wall z = -2.6 with windows.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import type { Outfit, Pen } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { RoomWorld, Stage, V3, card, clamp01, contact, floorPool, personAt } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { A, PSHOTS, at } from "./shots";
import { YOU } from "./kitchen";
import { Puppet, S, hit } from "./puppet";

const K = { du: at("du", 3), salto: at("Salto"), becken: at("Beckenrand"), haelfte: at("Hälfte", 2), kommt: at("kommt"), wasser: at("Wasser") };
const WY = -0.16, EX = -0.32, HC = 0.62, T0 = K.salto + 4, HIT = K.wasser - 2, HALF = K.haelfte + 2;
/** body centre and roll while jumping */
const jump = (f: number): { c: V3; th: number } => {
  if (f < T0) return { c: [EX, HC - 0.12 * S(K.salto - 6, T0 - 1, f), 0], th: 0 };
  const u = (f - T0) / (HIT - T0), uh = (HALF - T0) / (HIT - T0);
  if (u <= 1) { const y = HC + (WY + 0.56 - HC) * u + 1.8 * u * (1 - u); return { c: [EX + 1.75 * u, y, 0], th: -Math.PI * Math.min(1, u / uh) - 0.38 * Math.max(0, (u - uh) / (1 - uh)) }; }
  const d = (f - HIT) / 30; return { c: [EX + 1.75 + 0.08 * Math.min(d, 0.3), WY + 0.56 - Math.min(0.62, 3.2 * d), 0], th: -Math.PI - 0.38 + 0.3 * Math.min(1, d * 3) };
};
export const poolFlight = flight([
  { f: A.pool - 12, dur: 0, pos: [-1.9, 1.5, 3.4], look: [0.1, 0.7, -0.4], toPos: [-1.6, 1.42, 3.0], fov: 54, blur: 2 },
  { f: K.du - 2, dur: 12, pos: [-0.95, 1.05, 2.5], look: [EX + 0.2, 0.78, 0], toPos: [-0.9, 1.0, 2.25], fov: 44, blur: 3 },
  { f: K.salto - 6, dur: 10, pos: (f) => { const c = jump(f).c; return [c[0] + 0.15, c[1] + 0.12, 2.55]; }, look: (f) => { const c = jump(f).c; return [c[0] + 0.12, c[1] - 0.05, 0]; }, fov: 52, blur: 3 },
  { f: K.kommt - 4, dur: 10, pos: [0.75, WY + 0.16, 1.25], look: (f) => { const c = jump(f).c; return [c[0] + 0.1, Math.max(WY + 0.2, c[1] - 0.15), 0]; }, fov: 50, roll: 5, blur: 4 },
  { f: HIT + 4, dur: 14, pos: [0.4, 0.62, 2.1], look: [1.42, 0.05, 0], toPos: [0.5, 0.56, 1.9], fov: 46, blur: 3 },
], A.table + 12, [{ f: HIT, k: 1 }]);

const tile = () => ctex("plTile", 512, 512, (g) => { g.fillStyle = "#eef8f6"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#bfd8d6"; g.lineWidth = 4; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
const wallT = () => ctex("plWall", 512, 512, (g) => { g.fillStyle = "#4fc6d8"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; for (let i = 0; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
const waterT = () => ctex("plWater", 1024, 1024, (g) => { g.fillStyle = "#2fb0e0"; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 6; for (let i = 0; i < 60; i++) { const x = (i * 397) % 1024, y = (i * 211) % 1024; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 14, x + 60, y); g.stroke(); } g.fillStyle = "#1f7fc0"; for (let z = 128; z < 1024; z += 256) g.fillRect(0, z - 10, 1024, 20); });
const signT = () => ctex("plSign", 800, 300, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 800, 300); g.fillStyle = "#e8402c"; g.fillRect(12, 12, 776, 276); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 92px 'Arial Black', Arial, sans-serif"; g.fillText("BECKENRAND", 400, 140, 740); g.font = "bold 56px Arial, sans-serif"; g.fillText("Tiefe 1,20 m", 400, 232); });
const clockT = () => ctex("plClock", 256, 256, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#2a2230"; g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(186, 150); g.stroke(); });
const GUARD: Outfit = { jacket: "#e8402c", pants: "#e8402c", boots: "#f4e6c4", skin: "#ffffff", hat: "cap", cap: "#ffd23f", buttons: "#ffffff" };
const SWIM: Outfit = { ...YOU, jacket: "#3f78c8", buttons: "#3f78c8" };
const turn = (p: Pen) => { const g = p.g; g.setLineDash([26, 20]); g.lineWidth = 16; g.strokeStyle = "#ffd23c"; g.lineCap = "round"; g.beginPath(); g.arc(256, 256, 200, Math.PI, 2 * Math.PI); g.stroke(); g.setLineDash([]); g.fillStyle = "#ffd23c"; g.beginPath(); g.moveTo(420, 256); g.lineTo(500, 256); g.lineTo(456, 316); g.fill(); };
const splash = (k: number) => (p: Pen) => { const g = p.g; g.fillStyle = "#e8f8ff"; g.strokeStyle = "#1f7fc0"; g.lineWidth = 8; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * (i / 8)), r = 120 + 90 * k * (0.6 + 0.4 * Math.sin(i * 2.3)); g.beginPath(); g.ellipse(256 + r * Math.cos(a), 300 - r * Math.sin(a), 22, 34, -a + Math.PI / 2, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(256, 300, 170, 40, 0, 0, 7); g.fill(); g.stroke(); };
const whistle = (p: Pen) => { const g = p.g; g.strokeStyle = "#2a2230"; g.lineWidth = 12; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(40, 128, 50 + i * 40, -0.6, 0.6); g.stroke(); } };

export class PoolWorld extends RoomWorld {
  grade: GradeParams = { ky: [0.04, 0.13, 0.3, 0.575, 0.835, 0.958, 1], sat: [1.0, 1.06, 1.0], tintS: [0.03, -0.01], tintM: [-0.004, 0.004], tintH: [-0.01, 0.006], vig: [0.24, 0.36] };
  poolLook = { strength: 0.28, radius: 0.66, shade: [0.56, 0.64, 0.9] as V3, warm: [1.03, 1.0, 0.97] as V3 };
  private me: Puppet; private guard: Puppet; private water: THREE.Mesh; private ropes: THREE.Group[] = [];
  constructor() {
    super((_id, f) => poolFlight.cam(f), PSHOTS);
    this.ownLight = { lit: [1.5, 1.4, 1.22], shade: [0.5, 0.58, 0.82], lift: [0.04, 0.05, 0.08], charTint: [1, 1, 1], charShade: 1, charGrad: 0.03, sideTint: [0.95, 0.98, 1.03] };
    this.seedSun(6, -40, 50);
    const b = new Batch(), n = new Batch(), R = this.root, c = (k: string, hex: string) => lam("pl" + k, () => ({ color: hex }));
    const M = { deck: lam("plTileM", () => ({ map: tile() })), wall: lam("plWallM", () => ({ map: wallT() })), red: c("Red", "#e8402c"), white: c("White", "#ffffff"), yel: c("Yel", "#ffd23f"), steel: c("Steel", "#c4d0d4"), sky: c("Sky", "#9fdcff"), blue: c("Blue", "#2f6fb8"), ceil: c("Ceil", "#f4f0e2"), tileB: c("TileB", "#3aa8c8") };
    const bx = (m: THREE.Material, lo: V3, hi: V3) => b.add(boxGeo(V(...lo), V(...hi), 0, true), m);
    n.add(quad(V(-4, 0, 3), V(0, 0, 3), V(0, 0, -2.6), V(-4, 0, -2.6), 4, 5.6), M.deck); n.add(quad(V(4.4, 0, 3), V(6, 0, 3), V(6, 0, -2.6), V(4.4, 0, -2.6), 2, 5.6), M.deck);
    n.add(quad(V(0, WY - 1.2, 3), V(0, WY - 1.2, -2.6), V(0, 0, -2.6), V(0, 0, 3), 5, 1), M.wall); bx(M.white, [-0.08, -0.02, -2.6], [0.02, 0.03, 3]);
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.6), lam("plWaterM", () => ({ map: waterT() }))); this.water.rotation.x = -Math.PI / 2; this.water.position.set(2.2, WY, 0.2); this.water.receiveShadow = true; R.add(this.water);
    n.add(quad(V(-4, 0, -2.6), V(6, 0, -2.6), V(6, 3.6, -2.6), V(-4, 3.6, -2.6), 10, 3.6), M.wall); n.add(quad(V(-4, 3.6, 3), V(-4, 3.6, -2.6), V(6, 3.6, -2.6), V(6, 3.6, 3), 2, 2), M.ceil);
    for (let i = 0; i < 4; i++) { const x = -2.6 + i * 2.2; bx(M.white, [x - 0.04, 1.3, -2.6], [x + 1.64, 3.1, -2.56]); n.add(quad(V(x, 1.36, -2.55), V(x + 1.6, 1.36, -2.55), V(x + 1.6, 3.04, -2.55), V(x, 3.04, -2.55)), M.sky); bx(M.white, [x + 0.78, 1.36, -2.55], [x + 0.82, 3.04, -2.53]); }
    for (const z of [-1.4, -0.2, 1.0]) { const g = new THREE.Group(), rb = new Batch(); for (let i = 0; i < 44; i++) rb.add(new THREE.SphereGeometry(0.045, 10, 8).scale(1.3, 1, 1).translate(0.05 + i * 0.1, 0, 0), i % 6 < 3 ? M.red : M.white); rb.build(g); g.position.set(0, WY + 0.02, z); R.add(g); this.ropes.push(g); }
    const pl = (t: THREE.Texture, w: number, h: number, p: V3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.set(...p); m.layers.set(NOINK); R.add(m); return m; };
    pl(signT(), 0.9, 0.34, [-0.9, 1.15, -2.54]); pl(clockT(), 0.4, 0.4, [3.3, 2.9, -2.54]);
    // lifeguard chair on the far side
    for (const x of [3.0, 3.5]) for (const z of [-1.9, -1.5]) bx(M.white, [x, 0, z], [x + 0.05, 1.3, z + 0.05]); bx(M.red, [2.95, 1.3, -2.0], [3.6, 1.36, -1.4]); bx(M.red, [2.95, 1.36, -2.0], [3.6, 1.9, -1.94]);
    bx(M.steel, [-0.5, 0, -2.3], [-0.46, 0.9, -2.26]); b.add(new THREE.TorusGeometry(0.22, 0.06, 10, 24).translate(-0.48, 1.1, -2.24), M.red);
    addLamp(R, [0.5, 3.2, 0.5], { power: 1.2, reach: 5, bulb: 0, halo: 0, color: "#fff6e8" });
    n.build(R, false); b.build(R);
    this.me = new Puppet(R, "swim", SWIM, 7, 1, "#3f78c8"); this.guard = new Puppet(R, "guard", GUARD, 41, 1, "#e8402c");
  }
  protected tick(_id: number, f: number) {
    (this.water.material as THREE.MeshLambertMaterial).map!.offset.set(f * 0.0006, f * 0.0004);
    this.ropes.forEach((g, i) => { g.position.y = WY + 0.02 + 0.012 * Math.sin(f / 9 + i) + 0.03 * hit(f, HIT + 4 + i * 3, 10, 0.5); });
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, cam = poolFlight.cam(f).pos, j = jump(f), flying = f >= T0;
    if (!flying) {
      const sw = Math.sin((f - A.pool) / 6), up = S(K.du - 4, K.du + 6, f), crouch = S(K.salto - 6, T0 - 1, f);
      const arm = (s: number): V3 => [EX + s * (0.3 + 0.1 * up), 0.9 + 0.5 * up * (1 - crouch) + 0.15 * sw * (1 - up) - 0.3 * crouch, 0.12 + 0.1 * crouch];
      this.me.put(out, cam, f, light, [EX, -0.12 * crouch, 0], { expr: f < K.du ? "grin" : crouch > 0.3 ? "stern" : "laugh", tilt: 3 * sw * (1 - up) - 8 * crouch, facing: 1, look: 0.4 }, arm(-1), arm(1));
    } else {
      this.me.hide();
      const yaw = Math.atan2(cam[0] - j.c[0], cam[2] - j.c[2]), lx: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)], s = Math.sin(j.th), co = Math.cos(j.th);
      const feet: V3 = [j.c[0] + s * HC * lx[0], j.c[1] - co * HC, j.c[2] + s * HC * lx[2]], legs = f > HIT ? 14 * Math.sin((f - HIT) / 2.5) : 0;
      const ex = f < HALF - 8 ? "laugh" : f < HIT ? "shock" : "dazed";
      out.places.push({ ...personAt("swimfly", SWIM, feet[0], feet[2], { expr: ex, mode: "stand", noArms: true, tilt: legs, light, look: 0, facing: 1 }), y: feet[1], roll: j.th });
    }
    if (flying && f < HIT + 2) card(out, "turn", 512, 512, turn, EX + 0.88, HC + 0.32, -0.05, 1.5 * Math.min(1, (f - T0) / 8));
    if (f >= HIT - 1 && f < HIT + 26) { const k = clamp01((f - HIT + 1) / 8); card(out, "splash" + Math.round(k * 4), 512, 360, splash(k), EX + 1.78, WY + 0.22 * k, 0.04, 0.9 * (0.6 + 0.4 * k) * (f > HIT + 18 ? (HIT + 26 - f) / 8 : 1)); }
    // lifeguard on his chair: nods, then the whistle
    const alarm = f > HIT;
    this.guard.put(out, cam, f, light, [3.28, 1.36, -1.72], { expr: alarm ? "shock" : f > HALF ? "nervous" : "smile_closed", tilt: alarm ? 0 : 3 * Math.sin(f / 11), facing: -1, look: -0.4, noShadow: true }, alarm ? [3.06, 1.94, -1.6] : [3.08, 1.56, -1.6], [3.5, 1.56, -1.6]);
    if (alarm) card(out, "whistle", 256, 256, whistle, 2.86, 1.98, -1.55, 0.3 + 0.03 * Math.sin(f));
    if (!flying) contact(out, EX, 0, 0, 0.55); else if (j.c[1] < 1.4) contact(out, j.c[0], j.c[0] < 0 ? 0.002 : WY + 0.002, 0, 0.3);
    floorPool(out, 0.6, 0, -0.4, 4, "255,248,226", 0.22);
    return out;
  }
}
