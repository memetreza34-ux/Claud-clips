// House of Commons / British Parliament benches (shots 5, 7, and 14): green leather benches, oak panelling,
// tall Westminster drapes at back windows, Union Jack crest.
// Shot 5 (warm): Two MPs laugh uproariously mocking John Snow ("Unsinn!") while holding "LUFT ✓ / WASSER ❌".
// Shot 7 (golden): Servant drenches hanging drapes with foaming "CHLORKALK" bucket while MPs cough behind white curtains!
// Shot 14 (warm): Deadpan finale — proud MP wears shiny golden "TOP" medal, then winces at stink ("REINER EKEL!") with thumbs-up.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { grainTex, panelTex, plasterTex, wallpaperTex } from "../pigeon/ptex";
import { addLamp, flicker } from "../../lib/lamps";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { MP, MP_ALT, SERVANT, BADGES, drawBadge, drawBucket, drawCompareCard, drawMedal, drawPuff, drawSpark, drawStink } from "./draw";
import { arc3, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S5 = A(5), LACHEN = beat(5, "lachen"), UNSINN = beat(5, "Unsinn"), LUFT = beat(5, "Luft");
const S7 = A(7), TRAENKEN = beat(7, "tränken"), VORHAENGE = beat(7, "Vorhänge"), KALK = beat(7, "Kalk"), KEINER = beat(7, "keiner");
const S14 = A(14), RICHTIGE = beat(14, "Richtige"), EKEL = beat(14, "Ekel");

const CAMS: Record<number, ShotCam> = {
  5: {
    keys: [
      { f: S5, pos: [-0.22, 1.56, 2.02], look: [0.02, 1.28, -1.65], fov: 47 },
      { f: UNSINN - 6, dur: 14, pos: [-0.08, 1.54, 1.84], look: [0.02, 1.28, -1.65], fov: 47 },
      { f: LUFT - 6, dur: 12, pos: [0.02, 1.52, 1.72], look: [0.02, 1.28, -1.65], fov: 46 },
    ],
    creep: 0.0009,
    punch: [LACHEN, LUFT],
    kicks: [LUFT],
    cInf: [5.5, 6.5, 7],
  },
  7: {
    keys: [
      { f: S7, pos: [0.18, 1.58, 2.04], look: [0.0, 1.32, -1.7], fov: 47 },
      { f: VORHAENGE - 6, dur: 14, pos: [0.06, 1.54, 1.84], look: [0.0, 1.34, -1.7], fov: 47 },
      { f: KEINER - 6, dur: 12, pos: [-0.02, 1.52, 1.74], look: [0.0, 1.32, -1.7], fov: 46 },
    ],
    creep: 0.0009,
    punch: [KALK, KEINER],
    kicks: [KEINER],
    cInf: [5.5, 6.5, 7],
  },
  14: {
    keys: [
      { f: S14, pos: [-0.18, 1.54, 1.62], look: [0.0, 1.28, -1.6], fov: 44 },
      { f: RICHTIGE - 4, dur: 14, pos: [-0.06, 1.5, 1.34], look: [0.0, 1.3, -1.6], fov: 44 },
      { f: EKEL - 6, dur: 12, pos: [0.0, 1.48, 1.18], look: [0.0, 1.34, -1.6], fov: 44 },
    ],
    creep: 0.0008,
    punch: [RICHTIGE, EKEL],
    cInf: [5.5, 6, 7],
  },
};
export const parliamentCam = camOf(CAMS, PSHOTS);
export const parliamentDof = dofOf(CAMS);

const carpetTex = () =>
  ctex("gsPrCarp", 256, 256, (g, r) => {
    g.fillStyle = "#1f5a3c";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(10,40,25,0.25)" : "rgba(80,150,100,0.18)";
      g.fillRect(r() * 256, r() * 256, 3, 3);
    }
    g.strokeStyle = "#e0b448";
    g.lineWidth = 8;
    g.strokeRect(14, 14, 228, 228);
    g.fillStyle = "#e0b448";
    for (const [x, y] of [[128, 128], [40, 40], [216, 40], [40, 216], [216, 216]]) {
      g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y); g.fill();
    }
  });
/** buttoned green leather of the Commons benches */
const leatherTex = () =>
  ctex("gsPrLeather", 256, 256, (g, r) => {
    g.fillStyle = "#2f7d4c";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(12,48,28,0.55)";
    g.lineWidth = 3;
    for (let k = -256; k < 512; k += 64) {
      g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke();
      g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke();
    }
    for (let y = 0; y <= 256; y += 32) for (let x = (y / 32) % 2 ? 32 : 0; x <= 256; x += 64) {
      g.fillStyle = "#123c22"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
      g.fillStyle = "rgba(150,220,170,0.35)"; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2, 0, 7); g.fill();
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.04 * r()})`; g.fillRect(r() * 256, r() * 256, 6, 2); }
  });
/** royal crest above the Speaker's place: shield, crown, gold ribbon */
const crestTex = () =>
  ctex("gsPrCrest", 256, 288, (g) => {
    g.fillStyle = "#e3b13e";
    g.beginPath(); g.ellipse(128, 40, 54, 26, 0, Math.PI, 0); g.fill();
    for (const x of [86, 128, 170]) { g.beginPath(); g.arc(x, 22, 9, 0, 7); g.fill(); }
    g.fillStyle = "#b8262c"; g.fillRect(84, 40, 88, 12);
    const shield = new Path2D("M 56 64 L 200 64 L 200 160 Q 200 236 128 266 Q 56 236 56 160 Z");
    g.fillStyle = "#c8323a"; g.fill(shield);
    g.save(); g.clip(shield);
    g.fillStyle = "#2b4c9c"; g.fillRect(128, 64, 72, 92); g.fillRect(56, 156, 72, 120);
    g.fillStyle = "#f0c64a";
    for (const [x, y] of [[92, 100], [164, 196]]) { g.beginPath(); g.ellipse(x, y, 22, 14, -0.3, 0, 7); g.fill(); g.beginPath(); g.arc(x + 16, y - 14, 9, 0, 7); g.fill(); }
    g.fillStyle = "#f4ead0";
    g.beginPath(); g.moveTo(164, 80); g.lineTo(180, 132); g.lineTo(148, 132); g.fill();
    g.beginPath(); g.moveTo(92, 172); g.lineTo(108, 224); g.lineTo(76, 224); g.fill();
    g.restore();
    g.lineWidth = 7; g.strokeStyle = "#3b2416"; g.stroke(shield);
    g.fillStyle = "#e3b13e"; g.fillRect(36, 250, 184, 26);
    g.strokeStyle = "#3b2416"; g.lineWidth = 4; g.strokeRect(36, 250, 184, 26);
  });
/** a gentleman's portrait in the house style: white round head, dark coat, sideburns */
const portraitTex = (i: number) =>
  ctex(`gsPrPortrait${i}`, 160, 200, (g) => {
    const bg = ["#3d2a3a", "#2c3a4a", "#4a3324"][i % 3];
    const gr = g.createRadialGradient(80, 80, 10, 80, 100, 120);
    gr.addColorStop(0, "#8a6a4a"); gr.addColorStop(1, bg);
    g.fillStyle = gr; g.fillRect(0, 0, 160, 200);
    g.fillStyle = ["#1e2236", "#3a2030", "#20302a"][i % 3];
    g.beginPath(); g.ellipse(80, 196, 62, 70, 0, Math.PI, 0); g.fill();
    g.fillStyle = "#f4f0e6"; g.beginPath(); g.moveTo(66, 130); g.lineTo(80, 160); g.lineTo(94, 130); g.fill();
    g.fillStyle = "#fbf8f2"; g.strokeStyle = "#2a1e24"; g.lineWidth = 4;
    g.beginPath(); g.arc(80, 88, 36, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#6a4a36";
    if (i % 2 === 0) { g.fillRect(44, 82, 10, 30); g.fillRect(106, 82, 10, 30); } else { g.beginPath(); g.ellipse(80, 112, 20, 9, 0, 0, Math.PI); g.fill(); }
    g.fillStyle = "#2a1e24";
    g.beginPath(); g.arc(68, 86, 3.5, 0, 7); g.arc(92, 86, 3.5, 0, 7); g.fill();
    g.fillRect(70, 103, 20, 3);
    if (i % 3 === 1) { g.fillStyle = "#1a1a22"; g.fillRect(56, 18, 48, 40); g.fillRect(46, 54, 68, 8); }
  });
const paperTex = () =>
  ctex("gsPrPaper", 96, 128, (g) => {
    g.fillStyle = "#f6f0de"; g.fillRect(0, 0, 96, 128);
    g.fillStyle = "rgba(60,50,70,0.55)";
    for (let y = 18; y < 116; y += 9) g.fillRect(10, y, 50 + ((y * 7) % 26), 2.5);
    g.fillStyle = "#b8262c"; g.beginPath(); g.arc(76, 112, 7, 0, 7); g.fill();
  });

const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), m);
/** box of size w x h x d standing at (x, y, z), turned by yaw */
const rbox = (b: Batch, x: number, y: number, z: number, w: number, h: number, d: number, yaw: number, m: THREE.Material) =>
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2)), m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1)));
/** upright cylinder with its base at y */
const cyl = (b: Batch, r: number, h: number, x: number, y: number, z: number, m: THREE.Material, seg = 12, r2 = r) => {
  const g = new THREE.CylinderGeometry(r2, r, h, seg); g.translate(x, y + h / 2, z); b.add(g, m);
};
const ball = (b: Batch, r: number, x: number, y: number, z: number, m: THREE.Material) => {
  const g = new THREE.SphereGeometry(r, 12, 8); g.translate(x, y, z); b.add(g, m);
};

/** back benches and side tiers: where the crowd of MPs sits (seat heights for the sitters) */
const BACK_SEAT = 0.44, TIER = (t: number) => ({ x0: 2.0 + 0.55 * t, x1: 2.55 + 0.55 * t, seat: 0.44 + 0.3 * t });

export class ParliamentWorld extends RoomWorld {
  private winMat: THREE.MeshBasicMaterial;
  private drapes: THREE.Mesh[] = [];
  private flames: THREE.PointLight[] = [];

  constructor(kit: Kit) {
    super(parliamentCam, PSHOTS);
    for (const id of [5, 7, 14]) this.seedSun(id, 128, 30);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("gsPrFl", () => ({ map: carpetTex() })),
      low: lam("gsPrLow", () => ({ map: panelTex("#5e361e") })),
      wall: lam("gsPrWal", () => ({ map: wallpaperTex("#7a2c2c", "#c8964a") })),
      rail: lam("gsPrRl", () => ({ color: "#c99a3e" })),
      ceil: lam("gsPrCl", () => ({ map: plasterTex("#d9c9a8") })),
      bench: lam("gsPrBch", () => ({ map: leatherTex() })),
      oak: lam("gsPrOak", () => ({ map: grainTex("#6e4024") })),
      oakDark: lam("gsPrOakD", () => ({ color: "#4a2a17" })),
      winF: lam("gsPrWF", () => ({ color: "#eee3cc" })),
      drape: lam("gsPrDr", () => ({ color: "#f8f4ec" })),
      drapeWet: lam("gsPrDrW", () => ({ color: "#cce4be" })),
      gold: lam("gsPrGold", () => ({ color: "#e8b53c" })),
      brass: lam("gsPrBrass", () => ({ color: "#c79a3a" })),
      baize: lam("gsPrBaize", () => ({ color: "#2a6a40" })),
      paper: lam("gsPrPaper", () => ({ map: paperTex() })),
      wax: lam("gsPrWax", () => ({ color: "#fbf3dc" })),
      glass: lam("gsPrGlass", () => ({ color: "#9cc8d8" })),
      black: lam("gsPrBlack", () => ({ color: "#26222c" })),
      redBox: lam("gsPrRedBox", () => ({ color: "#9a2a2a" })),
      crest: lam("gsPrCrestM", () => ({ map: crestTex(), transparent: true, alphaTest: 0.5 })),
    };

    roomShell(walls, things, M, [[-1.55, -0.45, 1.3, 2.55], [0.45, 1.55, 1.3, 2.55]], [2.4, 2.0]);

    // coffered oak ceiling
    for (let z = -2.5; z <= 2.5; z += 1) box(things, -4, 3.02, z - 0.06, 4, 3.2, z + 0.06, M.oakDark);
    for (let x = -3; x <= 3; x += 1.5) box(things, x - 0.06, 3.02, -3, x + 0.06, 3.2, 3, M.oakDark);

    // public gallery above the windows: ledge, brass balusters, rail
    box(things, -4, 2.6, -3, 4, 2.66, -2.72, M.oak);
    for (let x = -3.9; x <= 3.9; x += 0.13) cyl(things, 0.012, 0.26, x, 2.66, -2.75, M.brass, 6);
    box(things, -4, 2.92, -2.79, 4, 2.96, -2.71, M.brass);

    // royal crest between the windows, gilt frame, two brass wall lamps beside it
    const crest = new THREE.PlaneGeometry(0.5, 0.56); crest.translate(0, 2.08, -2.955); walls.add(crest, M.crest);
    for (const sx of [-1, 1]) {
      box(things, sx * 0.31 - 0.015, 1.5, -2.99, sx * 0.31 + 0.015, 1.64, -2.94, M.brass);
      box(things, sx * 0.31 - 0.012, 1.62, -2.95, sx * 0.31 + 0.012, 1.64, -2.84, M.brass);
      cyl(things, 0.045, 0.07, sx * 0.31, 1.64, -2.84, M.brass, 10, 0.02);
      addLamp(R, [sx * 0.31, 1.75, -2.84], { power: 1.4, reach: 2.4, bulb: 0.035, halo: 0.32, color: "#ffc46e" });
    }

    for (const wx of [-1.0, 1.0]) {
      for (const [a, b] of [
        [V(wx - 0.6, 1.24, -3.04), V(wx + 0.6, 1.32, -2.86)],
        [V(wx - 0.6, 2.53, -3.04), V(wx + 0.6, 2.61, -2.94)],
      ] as const) things.add(boxGeo(a, b), M.winF);
    }
    for (const wx of [-1.0, 1.0]) {
      for (const [a, b] of [
        [V(wx - 0.6, 1.24, -3.04), V(wx + 0.6, 1.32, -2.86)],
        [V(wx - 0.6, 2.53, -3.04), V(wx + 0.6, 2.61, -2.94)],
      ] as const) things.add(boxGeo(a, b), M.winF);
    }

    this.winMat = new THREE.MeshBasicMaterial({ map: skyTex("day") });
    for (const wx of [-1.0, 1.0]) {
      const view = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), this.winMat);
      view.position.set(wx, 1.92, -3.45);
      view.layers.set(NOINK);
      R.add(view);
    }

    // Tall hanging window curtains (tint & billow during shot 7 lime soaking!)
    for (const cx of [-1.35, -0.65, 0.65, 1.35]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.38, 0.08), M.drape);
      d.position.set(cx, 1.94, -2.88);
      d.castShadow = true;
      R.add(d);
      this.drapes.push(d);
    }

    // back bench (the crowd sits here) on an oak base, brass rail on its back
    box(things, -1.9, 0, -2.55, 1.9, 0.12, -2.02, M.oakDark);
    box(things, -1.9, 0.12, -2.55, 1.9, BACK_SEAT, -2.05, M.bench);
    box(things, -1.9, BACK_SEAT, -2.66, 1.9, 0.98, -2.5, M.bench);
    box(things, -1.9, 0.98, -2.68, 1.9, 1.02, -2.48, M.brass);
    for (const x of [-1.9, 0, 1.9]) box(things, x - 0.05, 0, -2.6, x + 0.05, 1.08, -2.0, M.oak);

    // side tiers rising to the walls (seen when the camera turns)
    for (const sx of [-1, 1]) for (let t = 0; t < 3; t++) {
      const T = TIER(t), xa = sx * T.x0, xb = sx * T.x1;
      box(things, Math.min(xa, xb), 0, -2.7, Math.max(xa, xb), T.seat - 0.3, 1.4, M.oakDark);
      box(things, Math.min(xa, xb), T.seat - 0.3, -2.7, Math.max(xa, xb), T.seat, 1.4, M.bench);
      const bx = sx * (T.x1 - 0.07);
      box(things, Math.min(bx, sx * T.x1), T.seat, -2.7, Math.max(bx, sx * T.x1), T.seat + 0.42, 1.4, M.bench);
      for (const z of [-2.7, -0.6, 1.4]) box(things, Math.min(xa, xb), 0, z - 0.04, Math.max(xa, xb), T.seat + 0.5, z + 0.04, M.oak);
    }

    // portraits in gilt frames on the side walls
    [-2.0, -0.4, 1.2].forEach((z, i) => {
      for (const sx of [-1, 1]) {
        const pm = lam(`gsPrPor${i}${sx}`, () => ({ map: portraitTex(i + (sx > 0 ? 3 : 0)) }));
        const g = new THREE.PlaneGeometry(0.5, 0.62); g.rotateY(-sx * Math.PI / 2); g.translate(sx * 3.955, 2.05, z); walls.add(g, pm);
        box(things, sx * 3.94 - 0.02, 1.7, z - 0.31, sx * 3.94 + 0.02, 1.74, z + 0.31, M.gold);
        box(things, sx * 3.94 - 0.02, 2.36, z - 0.31, sx * 3.94 + 0.02, 2.4, z + 0.31, M.gold);
        box(things, sx * 3.94 - 0.02, 1.7, z - 0.31, sx * 3.94 + 0.02, 2.4, z - 0.27, M.gold);
        box(things, sx * 3.94 - 0.02, 1.7, z + 0.27, sx * 3.94 + 0.02, 2.4, z + 0.31, M.gold);
      }
    });

    // the dispatch table, fully dressed: baize, red boxes, the golden mace, papers, books, ink, water, candles
    box(things, -0.92, 0, -1.4, 0.92, 0.7, -0.8, M.oak);
    box(things, -0.96, 0.7, -1.44, 0.96, 0.72, -0.76, M.oakDark);
    box(things, -0.9, 0.72, -1.38, 0.9, 0.735, -0.82, M.baize);
    for (const x of [-0.88, 0.88]) box(things, x - 0.03, 0, -0.84, x + 0.03, 0.7, -0.78, M.oakDark);
    for (const sx of [-1, 1]) {
      box(things, sx * 0.62 - 0.13, 0.735, -1.3, sx * 0.62 + 0.13, 0.86, -1.1, M.redBox);
      box(things, sx * 0.62 - 0.135, 0.86, -1.305, sx * 0.62 + 0.135, 0.875, -1.095, M.brass);
      box(things, sx * 0.62 - 0.03, 0.8, -1.095, sx * 0.62 + 0.03, 0.83, -1.09, M.brass);
    }
    const mace = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 10); mace.rotateZ(Math.PI / 2); mace.translate(0, 0.76, -1.34); things.add(mace, M.gold);
    ball(things, 0.06, 0.52, 0.79, -1.34, M.gold);
    cyl(things, 0.045, 0.06, 0.52, 0.83, -1.34, M.gold, 8, 0.03);
    ball(things, 0.03, -0.5, 0.76, -1.34, M.gold);
    for (let i = 0; i < 6; i++) rbox(things, -0.62 + (i % 3) * 0.035, 0.735 + Math.floor(i / 3) * 0.004, -0.95 - (i % 2) * 0.04, 0.2, 0.003, 0.27, 0.25 - i * 0.13, M.paper);
    for (let i = 0; i < 8; i++) rbox(things, 0.42 + (i % 2) * 0.01, 0.735 + i * 0.006, -0.94, 0.2, 0.005, 0.27, -0.1 + 0.03 * i, M.paper);
    cyl(things, 0.03, 0.04, 0.32, 0.735, -0.9, M.black, 10, 0.022);
    const quill = new THREE.ConeGeometry(0.014, 0.26, 5); quill.rotateZ(0.5); quill.translate(0.36, 0.86, -0.9); things.add(quill, M.wax);
    cyl(things, 0.045, 0.18, -0.36, 0.735, -0.92, M.glass, 10, 0.02);
    for (const gx of [-0.27, -0.22]) cyl(things, 0.025, 0.08, gx, 0.735, -0.86, M.glass, 8);
    // candelabra: one light, three flames
    cyl(things, 0.06, 0.02, 0.78, 0.735, -0.96, M.brass);
    cyl(things, 0.012, 0.22, 0.78, 0.755, -0.96, M.brass, 6);
    box(things, 0.68, 0.96, -0.97, 0.88, 0.98, -0.95, M.brass);
    for (const cx of [0.68, 0.78, 0.88]) {
      cyl(things, 0.014, 0.1, cx, 0.98, -0.96, M.wax, 8);
      addLamp(R, [cx, 1.105, -0.96], { flame: true, bulb: 0.014, halo: 0.18, noLight: cx !== 0.78, color: "#ffb35a" });
    }
    this.flames.push(addLamp(R, [0.78, 1.15, -0.96], { power: 0.9, reach: 2.0, bulb: 0, halo: 0, color: "#ffad55" }));

    // brass chandelier over the table: the main warm light of the room
    cyl(things, 0.008, 0.48, 0, 2.62, -1.15, M.black, 4);
    const ring = new THREE.TorusGeometry(0.34, 0.018, 6, 28); ring.rotateX(Math.PI / 2); ring.translate(0, 2.5, -1.15); things.add(ring, M.brass);
    cyl(things, 0.05, 0.16, 0, 2.42, -1.15, M.brass, 10, 0.02);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, x = 0.34 * Math.cos(a), z = -1.15 + 0.34 * Math.sin(a);
      cyl(things, 0.013, 0.08, x, 2.5, z, M.wax, 6);
      addLamp(R, [x, 2.6, z], { flame: true, bulb: 0.016, halo: 0.22, noLight: true, color: "#ffbf66" });
    }
    this.flames.push(addLamp(R, [0, 2.45, -1.15], { power: 3.2, reach: 4.6, bulb: 0, halo: 0, color: "#ffbd6a" }));

    // things left lying around: top hats and books on the benches, an umbrella, papers on the floor
    const hat = (x: number, y: number, z: number) => { cyl(things, 0.1, 0.012, x, y, z, M.black, 14); cyl(things, 0.065, 0.15, x, y + 0.012, z, M.black, 12, 0.07); };
    hat(-1.55, BACK_SEAT, -2.3); hat(1.05, BACK_SEAT, -2.3); hat(-2.25, TIER(0).seat, 0.6);
    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("books", 1.62, BACK_SEAT, -2.3, 0.12, 0.4);
    P("books", -0.78, 0.735, -1.08, 0.1, 1.2);
    placeProp(things, glow, kit, "rugRectangle", 0, 0.004, 0.25, { w: 1.7 }, Math.PI / 2);
    const umb = new THREE.CylinderGeometry(0.06, 0.012, 0.85, 8); umb.rotateZ(-0.2); umb.translate(-1.95, 0.42, -1.6); things.add(umb, M.black);
    for (let i = 0; i < 7; i++) rbox(things, -1.2 + i * 0.4 + 0.13 * Math.sin(i * 3), 0.006, -0.3 + 0.5 * Math.cos(i * 2.1), 0.2, 0.002, 0.27, i * 0.9, M.paper);

    // foreground: carved bench end with a small lamp, close to the lens (soft and blurred)
    box(things, -0.5, 0, 0.42, -0.36, 0.95, 0.56, M.oak);
    ball(things, 0.07, -0.43, 1.0, 0.49, M.brass);
    addLamp(R, [-0.43, 1.12, 0.49], { power: 0.6, reach: 1.4, bulb: 0.03, halo: 0.25, color: "#ffc070" });

    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected tick(id: number, f: number) {
    flicker(this.flames[0], 0.9, f, 1);
    flicker(this.flames[1], 3.2, f, 4);
    this.winMat.map = skyTex(id === 7 ? "golden" : "day");
    const lime = id === 7 && f >= TRAENKEN;
    const sw = id === 7 ? Math.sin(f * 0.25) * 0.08 : Math.sin(f * 0.08) * 0.02;
    this.drapes.forEach((d, idx) => {
      d.rotation.x = sw * (idx % 2 ? 1 : -1);
      (d.material as THREE.MeshLambertMaterial).color.set(lime ? "#d6eec4" : "#f8f4ec");
    });
  }

  /** the House behind and beside the speakers: MPs on the benches react to each shot (laugh at Snow, then suffer) */
  private crowd(out: Stage, id: number, L: number) {
    const mock = id === 5;
    const seats: [number, number, number, boolean][] = [
      [-1.45, BACK_SEAT, -2.0, true], [-0.82, BACK_SEAT, -2.0, false], [0.86, BACK_SEAT, -2.0, true], [1.5, BACK_SEAT, -2.0, false],
      [-(TIER(0).x0 + 0.27), TIER(0).seat, -1.3, false], [-(TIER(0).x0 + 0.27), TIER(0).seat, 0.1, true],
      [TIER(0).x0 + 0.27, TIER(0).seat, -0.9, true], [-(TIER(1).x0 + 0.27), TIER(1).seat, -0.5, false], [TIER(1).x0 + 0.27, TIER(1).seat, 0.4, false],
    ];
    const exprs = mock ? (["laugh", "grin", "laugh", "smile"] as const) : (["pained", "shock", "pained", "dazed"] as const);
    seats.forEach(([x, seat, z, alt], i) => {
      out.places.push({
        ...personAt(`CRWD${i}`, alt ? MP_ALT : MP, x, z, { mode: "sit", expr: exprs[i % 4], look: x < 0 ? 0.3 : -0.3, light: L, seed: 20 + i }),
        y: seat - 0.14,
        scale: 0.92,
      });
    });
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);
    this.crowd(out, id, L);

    if (id === 5) {
      const laugh = f >= LACHEN - LEAD;
      const air = f >= LUFT - LEAD;
      out.places.push(
        personAt("MP5a", MP, -0.28, -1.78, {
          mode: "stand",
          expr: laugh ? "laugh" : "grin",
          facing: 1,
          look: 0.4,
          blink: !laugh && blinkAt(f, 2),
          arms: air ? ["point", "hip"] : laugh ? ["up", "hip"] : ["hip", "hip"],
          headTilt: laugh ? Math.round(Math.sin(f * 0.5) * 5) : 0,
          light: L,
          seed: 4,
        }),
      );
      out.places.push(
        personAt("MP5b", MP_ALT, 0.28, -1.82, {
          mode: "stand",
          expr: laugh ? "laugh" : "smile",
          facing: -1,
          look: -0.4,
          blink: !laugh && blinkAt(f, 8),
          arms: laugh ? ["up", "wave"] : ["hip", "hip"],
          wave: Math.sin(f * 0.45) * 0.4,
          light: L,
          seed: 9,
        }),
      );
      contact(out, -0.28, 0, -1.78, 0.55);
      contact(out, 0.28, 0, -1.82, 0.54);

      if (f >= UNSINN - LEAD) {
        const s = Math.max(0.15, ease.back((f - (UNSINN - LEAD)) / 7, 2.0));
        card(out, "pr5_drop", 240, 240, drawCompareCard("drop_x"), -0.26, 0.98, -1.05, 0.34 * s);
      }
      if (air) {
        const s = Math.max(0.15, ease.back((f - (LUFT - LEAD)) / 7, 2.2));
        card(out, "pr5_air", 240, 240, drawCompareCard("air_ok"), 0.26, 0.98, -1.05, 0.35 * s);
        const sp = (f >> 1) % 3;
        card(out, `pr5_sp_${sp}`, 160, 160, drawSpark(sp), 0.26, 1.2, -0.98, 0.22, false, f * 0.3);
      }
      return out;
    }

    if (id === 7) {
      const soak = f >= TRAENKEN - LEAD;
      const fail = f >= KEINER - LEAD;
      out.places.push(
        personAt("SERV7", SERVANT, -0.46, -1.76, {
          mode: "stand",
          expr: "nervous",
          facing: 1,
          look: 0.4,
          blink: blinkAt(f, 3),
          arms: soak ? ["up", "reach"] : ["reach", "hip"],
          tilt: soak ? 6 : 0,
          light: L,
          seed: 2,
        }),
      );
      out.places.push(
        personAt("MP7", MP, 0.38, -1.84, {
          mode: "stand",
          expr: fail ? "pained" : "shock",
          facing: -1,
          look: -0.3,
          blink: blinkAt(f, 6),
          arms: ["cheek", "cheek"],
          headTilt: Math.round(Math.sin(f * 0.45) * 4) - 6,
          light: L,
          seed: 4,
        }),
      );
      contact(out, -0.46, 0, -1.76, 0.52);
      contact(out, 0.38, 0, -1.84, 0.56);

      // Servant carries foaming CHLORKALK bucket near table + lime splashes arcing onto right curtain!
      card(out, "pr7_bkt", 260, 260, drawBucket("CHLORKALK", "#dff6d4"), -0.18, 0.94, -1.06, 0.38);
      if (soak) {
        const u = ((f - (TRAENKEN - LEAD)) % 16) / 16;
        const splash = arc3([-0.15, 1.12, -1.15], [0.55, 1.58, -2.55], 0.32, u);
        card(out, `pr7_lime_${f % 2}`, 200, 140, drawPuff(f % 4, "#e6fad8"), splash[0], splash[1], splash[2], 0.28);
      }
      // Persistent green stink puffs curl through the wet curtains anyway!
      const ph = (f % 16) / 16;
      const sy = 1.15 + ((f * 0.018) % 0.65);
      card(out, `pr7_st_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), 0.14, sy, -1.48, 0.48);
      if (fail) {
        const bs = Math.max(0.15, ease.back((f - (KEINER - LEAD)) / 7, 2.2));
        if (BADGES) card(out, "pr7_no", 320, 220, drawBadge("WIRKT NICHT!", "#d93a2f", "#ffffff"), 0.06, 1.98, -1.65, 0.48 * bs);
      }
      return out;
    }

    // Shot 14 (warm deadpan finale): proud MP gleams with gold medal, then recoils holding cheek/nose in disgust while still giving thumbs-up!
    const medalIn = ease.back(clamp01((f - (RICHTIGE - 6)) / 10), 1.9);
    const clip = f >= EKEL - 10;
    out.places.push(
      personAt("MP14", MP, 0.0, -1.68, {
        mode: "stand",
        expr: clip ? "pained" : "grin",
        facing: 0,
        look: clip ? -0.4 : 0.0,
        blink: !clip && blinkAt(f, 5),
        arms: clip ? ["cheek", "thumb"] : ["thumb", "hip"],
        headTilt: clip ? -8 + Math.round(Math.sin(f * 0.45) * 3) : Math.round(Math.sin(f * 0.16) * 2),
        light: L,
        seed: 4,
      }),
    );
    contact(out, 0, 0, -1.68, 0.6);

    // Shiny medal pinned cleanly on chest above bottom caption (`y = 1.06, z = -1.32`)
    if (medalIn > 0.02) {
      card(out, "pr14_med", 180, 200, drawMedal, 0.14, 1.08, -1.32, 0.22 * medalIn);
      const sp = (f >> 1) % 3;
      card(out, `pr14_sp_${sp}`, 160, 160, drawSpark(sp), 0.28, 1.18, -1.26, 0.18, false, f * 0.25);
    }

    // Green stink squiggle drifts past on the left while "REINER EKEL!" pops crisp above top hat
    const pinU = ease.back(clamp01((f - (EKEL - 8)) / 8), 2.2);
    if (pinU > 0.02) {
      const ph = (f % 16) / 16;
      card(out, `pr14_st_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), -0.34, 1.38 + ((f * 0.015) % 0.25), -1.36, 0.44 * pinU);
      if (BADGES) card(out, "pr14_ek", 320, 220, drawBadge("REINER EKEL!", "#ffe24a"), 0.0, 2.04, -1.5, 0.44 * pinU);
    }
    return out;
  }
}
