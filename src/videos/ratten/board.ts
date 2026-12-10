// Briefing chalkboard room (shots 2 and 6): live animated chalk & marker canvas on blackboard.
// Shot 2 (day): "1902" stamps onto board, colonial street houses draw in stroke-by-stroke, bright blue pipes expand left-to-right
// with pulsing water waves and dancing chalk rats!
// Shot 6 (warm): pink curly-tail confetti rains down while April -> Mai -> Juni bars climb skyward and burst past "20.000!"!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { Pen } from "../pigeon/toon";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CLERK, GOVERNOR, drawBadge, drawTail } from "./draw";
import { addPendant, fxPool, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S2 = A(2), BAUT = beat(2, "baut"), ROHRE = beat(2, "Abwasserrohre"), STRASSEN = beat(2, "Straßen");
const S6 = A(6), LANDEN = beat(6, "landen"), ZWANG = beat(6, "zwanzigtausend"), TAGEN = beat(6, "Tagen");

const BZ = -2.93, BX0 = -1.0, BY1 = 2.45, CW = 2.0, CH = 1.4;
const bx = (c: number) => BX0 + (c / 1000) * CW;

const CAMS: Record<number, ShotCam> = {
  2: {
    keys: [
      { f: S2, pos: [-1.15, 1.72, 0.72], look: [bx(430), 1.76, BZ], fov: 46 },
      { f: BAUT, dur: 14, pos: [0.02, 1.72, 1.18], look: [bx(500), 1.74, BZ], fov: 46 },
      { f: ROHRE - 4, dur: 14, pos: [0.18, 1.66, 1.72], look: [bx(530), 1.66, BZ], fov: 49 },
    ],
    creep: 0.0009,
    punch: [ROHRE, STRASSEN],
    kicks: [ROHRE],
    cInf: [5.5, 6.5, 7],
  },
  6: {
    keys: [
      { f: S6, pos: [-0.45, 1.66, 1.15], look: [bx(490), 1.68, BZ], fov: 46 },
      { f: LANDEN, dur: 14, pos: [0.1, 1.72, 1.25], look: [bx(510), 1.72, BZ], fov: 47 },
      { f: ZWANG - 6, dur: 10, pos: [0.18, 1.74, 1.72], look: [bx(540), 1.76, BZ], fov: 49 },
    ],
    creep: 0.0009,
    kicks: [ZWANG],
    punch: [ZWANG, TAGEN],
    cInf: [6, 6.5, 7],
  },
};
export const boardCam = camOf(CAMS, PSHOTS);
export const boardDof = dofOf(CAMS);

const slateTex = () =>
  ctex("rtBdSlate", 1024, 720, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 1024, 720);
    gr.addColorStop(0, "#2d684c");
    gr.addColorStop(1, "#22523a");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 720);
    for (let i = 0; i < 22; i++) {
      g.strokeStyle = `rgba(230,242,232,${0.03 + 0.04 * r()})`;
      g.lineWidth = 18 + r() * 26;
      g.beginPath();
      g.arc(r() * 1024, r() * 720, 50 + r() * 120, r() * 6, r() * 6 + 2);
      g.stroke();
    }
  });

const calTex = () =>
  ctex("rtBdCal", 256, 340, (g) => {
    g.fillStyle = "#fbf6e8";
    g.fillRect(0, 0, 256, 340);
    g.fillStyle = "#2c5498";
    g.fillRect(0, 0, 256, 108);
    g.fillStyle = "#fbf6e8";
    g.font = "bold 42px Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("1902", 128, 70);
    g.fillStyle = "#e2dccb";
    for (let rr = 0; rr < 5; rr++) {
      for (let c = 0; c < 7; c++) g.fillRect(12 + c * 34, 124 + rr * 40, 28, 32);
    }
    g.strokeStyle = "#d93a2f";
    g.lineWidth = 7;
    g.beginPath();
    g.arc(162, 180, 22, 0, 7);
    g.stroke();
  });

class LiveBoard {
  mat: THREE.MeshBasicMaterial;
  private tex: THREE.CanvasTexture;
  private g: CanvasRenderingContext2D;
  private lastKey = "";

  constructor(parent: THREE.Object3D) {
    const cv = document.createElement("canvas");
    cv.width = 1600;
    cv.height = 1120;
    this.g = cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), this.mat);
    mesh.position.set(BX0 + CW / 2, BY1 - CH / 2, BZ + 0.007);
    mesh.layers.set(NOINK);
    parent.add(mesh);
  }

  update(id: number, f: number) {
    const key = `${id}:${Math.floor(f / 2)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 1600, 1120);
    g.setTransform(1.6, 0, 0, 1.6, 0, 0);
    const p = new Pen(g);

    if (id === 2) {
      const hU = ease.out(clamp01((f - (BAUT - 6)) / 18));
      const pipeU = ease.out(clamp01((f - (ROHRE - 8)) / 24));
      const strU = ease.out(clamp01((f - (STRASSEN - 10)) / 14));

      g.fillStyle = "#fbf6e4";
      g.font = "bold 56px Arial Black, sans-serif";
      g.textAlign = "left";
      g.fillText("HANOI 1902 — KANALPLAN", 58, 92);

      // Houses popping smoothly in one after another along street line
      const streetW = 860 * Math.max(0.05, hU);
      p.stroke([[60, 240], [60 + streetW, 240]], 8, "#f5e9be");
      [110, 320, 540, 750].forEach((hx, idx) => {
        const s = clamp01(hU * 1.4 - idx * 0.22);
        if (s > 0.02) {
          const hh = 110 * ease.back(s, 1.6);
          p.poly([[hx, 240], [hx, 240 - hh * 0.72], [hx + 65, 240 - hh], [hx + 130, 240 - hh * 0.72], [hx + 130, 240]], "#fff4d2", 6);
        }
      });

      // Cyan pipes visibly extending rightwards + vertical shafts dropping down
      if (pipeU > 0.01) {
        const pw = 830 * pipeU;
        p.stroke([[80, 355], [80 + pw, 355]], 34, "#7cc4f5");
        p.stroke([[80, 505], [80 + pw, 505]], 34, "#7cc4f5");
        for (const vx of [210, 480, 760]) {
          if (80 + pw > vx) {
            const drop = clamp01((80 + pw - vx) / 140);
            p.stroke([[vx, 240], [vx, 240 + 265 * drop]], 24, "#7cc4f5");
          }
        }
        // Little moving dashes simulating flow!
        const flowOff = (f * 8) % 60;
        for (let x = 100 + flowOff; x < 70 + pw; x += 60) {
          p.stroke([[x, 355], [x + 24, 355]], 8, "#dcf4ff");
          p.stroke([[x, 505], [x + 24, 505]], 8, "#dcf4ff");
        }
      }

      if (strU > 0.05) {
        g.fillStyle = "#ffe24a";
        g.font = "bold 58px Arial Black, sans-serif";
        g.textAlign = "center";
        g.fillText("MODERN & SCHICK!", 510, 640);
      }
      return;
    }

    // Shot 6: growing animated chart spiking way up on "zwanzigtausend"!
    g.fillStyle = "#fbf6e4";
    g.font = "bold 50px Arial Black, sans-serif";
    g.textAlign = "left";
    g.fillText("ABGEGEBENE SCHWÄNZE", 60, 92);

    const apU = ease.back(clamp01((f - (S6 + 4)) / 12), 1.4);
    const maU = ease.back(clamp01((f - (LANDEN - 6)) / 14), 1.4);
    const juU = ease.spring(clamp01((f - (ZWANG - 8)) / 16), 2.0, 5.0);

    const bars: [string, number, string][] = [
      ["APRIL", 140 * apU, "#86c8ec"],
      ["MAI", 290 * maU, "#ffd24a"],
      ["JUNI", 490 * Math.max(0.05, juU), "#ff4f42"],
    ];
    p.stroke([[90, 610], [920, 610]], 8, "#fbf6e4");
    bars.forEach(([lbl, bh, col], i) => {
      const bx0 = 150 + i * 255;
      if (bh > 2) {
        p.poly([[bx0, 606], [bx0 + 140, 606], [bx0 + 140, 606 - bh], [bx0, 606 - bh]], col, 7);
      }
      g.fillStyle = "#fbf6e4";
      g.font = "bold 30px Arial Black, sans-serif";
      g.textAlign = "center";
      g.fillText(lbl, bx0 + 70, 654);
    });
    if (f >= ZWANG - 6) {
      g.fillStyle = "#ffe24a";
      g.font = "bold 62px Arial Black, sans-serif";
      g.textAlign = "center";
      g.fillText("20.000+ / TAG!", 650, 175);
    }
    this.tex.needsUpdate = true;
  }
}

export class BoardWorld extends RoomWorld {
  private live: LiveBoard;
  private winMat: THREE.MeshBasicMaterial;

  constructor(kit: Kit) {
    super(boardCam, PSHOTS);
    for (const id of [2, 6]) this.seedSun(id, 125, 30);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("rtBdFloor", () => ({ color: "#c29258" })),
      low: lam("rtBdLow", () => ({ map: panelTex("#7a4a2e") })),
      wall: lam("rtBdWall", () => ({ map: plasterTex("#efe1c2") })),
      rail: lam("rtBdRail", () => ({ color: "#4d2f1e" })),
      ceil: lam("rtBdCeil", () => ({ map: plasterTex("#f6ecd7") })),
      frame: lam("rtBdFrame", () => ({ color: "#9a6236" })),
      frameD: lam("rtBdFrameD", () => ({ color: "#5e361d" })),
      slate: lam("rtBdSlate", () => ({ map: slateTex() })),
      cal: lam("rtBdCal", () => ({ map: calTex() })),
      winF: lam("rtBdWinF", () => ({ color: "#f3ebd6" })),
    };

    roomShell(walls, things, M, [[2.5, 3.5, 1.35, 2.6]], [2.4, 1.8]);
    for (const [a, b] of [
      [V(2.44, 1.29, -3.04), V(3.56, 1.37, -2.86)],
      [V(2.44, 2.58, -3.04), V(3.56, 2.66, -2.94)],
      [V(2.44, 1.35, -3.04), V(2.52, 2.6, -2.94)],
      [V(3.48, 1.35, -3.04), V(3.56, 2.6, -2.94)],
    ] as const) {
      things.add(boxGeo(a, b), M.winF);
    }

    this.winMat = new THREE.MeshBasicMaterial({ map: skyTex("day") });
    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), this.winMat);
    view.position.set(3.0, 1.95, -3.5);
    view.layers.set(NOINK);
    R.add(view);

    const fx0 = BX0 - 0.1, fx1 = BX0 + CW + 0.1, fy0 = BY1 - CH - 0.1, fy1 = BY1 + 0.1;
    things.add(boxGeo(V(fx0 - 0.03, fy0 - 0.03, -2.99), V(fx1 + 0.03, fy1 + 0.03, -2.965)), M.frameD);
    walls.add(boxGeo(V(BX0 - 0.02, BY1 - CH - 0.02, -2.97), V(BX0 + CW + 0.02, BY1 + 0.02, BZ)), M.slate);
    for (const [a, b] of [
      [V(fx0, fy1 - 0.1, -2.97), V(fx1, fy1, -2.9)],
      [V(fx0, fy0, -2.97), V(fx1, fy0 + 0.1, -2.9)],
      [V(fx0, fy0, -2.97), V(fx0 + 0.1, fy1, -2.9)],
      [V(fx1 - 0.1, fy0, -2.97), V(fx1, fy1, -2.9)],
    ] as const) {
      things.add(boxGeo(a, b), M.frame);
    }
    things.add(boxGeo(V(fx0 + 0.05, fy0 - 0.02, -2.97), V(fx1 - 0.05, fy0 + 0.02, -2.78)), M.frame);
    walls.add(boxGeo(V(1.3, 1.45, -2.98), V(1.85, 2.2, -2.95)), M.cal);

    addPendant(things, R, 0, 2.7, -2.3);
    addPendant(things, R, 0.9, 2.52, -0.8);

    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("bookcaseOpen", -3.7, 0, -1.5, 1.9, Math.PI / 2);
    P("pottedPlant", -2.6, 0, -2.6, 1.35);
    P("pottedPlant", -1.0, 0, -0.5, 1.6);
    P("coatRackStanding", 3.65, 0, -2.6, 1.8);
    P("chairDesk", 2.9, 0, -0.9, 1.0, Math.PI);
    P("trashcan", -1.45, 0, -2.6, 0.45);
    P("chair", 2.7, 0, -0.35, 0.95, -0.4);

    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
    this.live = new LiveBoard(R);
  }

  protected tick(id: number, f: number) {
    this.winMat.map = skyTex(id === 6 ? "golden" : "day");
    this.live.update(id, f);
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);
    card(out, "pool|b", 256, 256, fxPool(0.14), 0, 2.2, BZ + 0.03, 1.8, true);

    if (id === 2) {
      const pointUp = f >= ROHRE - LEAD;
      out.places.push(
        personAt("GOV2", GOVERNOR, 0.86, -2.35, {
          mode: "stand",
          expr: f >= STRASSEN - LEAD ? "grin" : "smile",
          facing: -1,
          look: -0.6,
          blink: blinkAt(f, 2),
          arms: pointUp ? ["point", "hip"] : ["hip", "hip"],
          headTilt: pointUp ? -3 : 0,
          light: L,
          seed: 3,
        }),
      );
      contact(out, 0.86, 0, -2.35, 0.6);
      return out;
    }

    // Shot 6: Clerk throws arms in air cheering as falling pink curly tails rain down onto the board tray!
    const burst = f >= ZWANG - LEAD;
    out.places.push(
      personAt("CLERK6", CLERK, 0.88, -2.35, {
        mode: "stand",
        expr: burst ? "laugh" : "grin",
        facing: -1,
        look: -0.5,
        blink: blinkAt(f, 4),
        arms: burst ? ["up", "up"] : ["point", "hip"],
        light: L,
        seed: 7,
      }),
    );
    contact(out, 0.88, 0, -2.35, 0.6);

    if (f >= LANDEN - 6) {
      for (let k = 0; k < 7; k++) {
        const dropT = ((f - (LANDEN - 6) + k * 5) % 34) / 34;
        const tx = -0.82 + k * 0.25 + Math.sin(f * 0.14 + k) * 0.06;
        const ty = 2.65 - dropT * 1.9;
        card(out, "bd_rain", 160, 140, drawTail, tx, ty, -2.7, 0.22, false, f * 0.1 + k);
      }
    }

    if (burst) {
      const s = ease.back((f - (ZWANG - LEAD)) / 7, 2.2);
      card(out, "badge_20k", 320, 220, drawBadge("20.000!", "#ffe24a"), 0.42, 2.48, -2.4, 0.6 * Math.max(0.1, s));
    }
    return out;
  }
}
