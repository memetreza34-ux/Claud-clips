// Night-blue explanation blackboard room (shot 10 — "Die Sache ist die"):
// Uses LiveCanvas from ../../lib/room so every frame sets tex.needsUpdate = true (zero frozen canvas bugs!).
// Bazalgette stands clearly on the right tray pointing smoothly while live chalk draws "GESTANK ❌" vs "WASSER ✓"!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { Pen } from "../pigeon/toon";
import { LiveCanvas, RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { ENGINEER, drawSpark } from "./draw";
import { addPendant, fxPool, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S10 = A(10), GESTANK = beat(10, "Gestank"), TOD = beat(10, "Tod"), TRINKWASSER = beat(10, "Trinkwasser");
const BZ = -2.93, BX0 = -1.0, BY1 = 2.45, CW = 2.0, CH = 1.4;

// Clean centered camera glide with zero zig-zags and zero foreground obstacles in ray
const CAMS: Record<number, ShotCam> = {
  10: {
    keys: [
      { f: S10, pos: [-0.14, 1.72, 2.12], look: [0.02, 1.7, BZ], fov: 48 },
      { f: TOD - 6, dur: 14, pos: [-0.04, 1.7, 1.96], look: [0.04, 1.68, BZ], fov: 48 },
      { f: TRINKWASSER - 8, dur: 12, pos: [0.04, 1.68, 1.88], look: [0.04, 1.68, BZ], fov: 48 },
    ],
    creep: 0.0009,
    punch: [TOD, TRINKWASSER],
    kicks: [TRINKWASSER],
    cInf: [5.5, 6.5, 7],
  },
};
export const boardCam = camOf(CAMS, PSHOTS);
export const boardDof = dofOf(CAMS);

const slateTex = () =>
  ctex("gsBdSl", 1024, 720, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 1024, 720);
    gr.addColorStop(0, "#245448");
    gr.addColorStop(1, "#183c36");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 720);
    for (let i = 0; i < 20; i++) {
      g.strokeStyle = `rgba(220,242,235,${0.03 + 0.04 * r()})`;
      g.lineWidth = 18 + r() * 24;
      g.beginPath();
      g.arc(r() * 1024, r() * 720, 48 + r() * 110, r() * 6, r() * 6 + 2);
      g.stroke();
    }
  });

export class BoardWorld extends RoomWorld {
  private live: LiveCanvas;

  constructor(kit: Kit) {
    super(boardCam, PSHOTS);
    this.seedSun(10, 125, 32);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("gsBdFl", () => ({ color: "#8c6b50" })),
      low: lam("gsBdLow", () => ({ map: panelTex("#4d382c") })),
      wall: lam("gsBdWal", () => ({ map: plasterTex("#8fa0bd") })),
      rail: lam("gsBdRl", () => ({ color: "#362724" })),
      ceil: lam("gsBdCl", () => ({ map: plasterTex("#cfd6e4") })),
      frame: lam("gsBdFr", () => ({ color: "#8c5c36" })),
      frameD: lam("gsBdFrD", () => ({ color: "#52321e" })),
      slate: lam("gsBdSl", () => ({ map: slateTex() })),
      winF: lam("gsBdWF", () => ({ color: "#dfe2e6" })),
    };

    roomShell(walls, things, M, [[2.5, 3.5, 1.35, 2.6]], [2.4, 1.8]);
    for (const [a, b] of [
      [V(2.44, 1.29, -3.04), V(3.56, 1.37, -2.86)],
      [V(2.44, 2.58, -3.04), V(3.56, 2.66, -2.94)],
    ] as const) things.add(boxGeo(a, b), M.winF);

    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: skyTex("night") }));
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
    ] as const) things.add(boxGeo(a, b), M.frame);

    addPendant(things, R, 0, 2.7, -2.2, "#46708a");

    // Furniture far outside center camera sightlines (`x = -2.8..3.4`)!
    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("bookcaseOpen", -3.4, 0, -1.6, 1.9, Math.PI / 2);
    P("pottedPlant", -2.5, 0, -2.5, 1.3);
    P("coatRackStanding", 3.4, 0, -2.5, 1.8);

    const D = dress(things, glow, R);
    // the night lecture: lamps beside the board, a side table with specimens, books on the floor
    D.sconce(-1.4, 2.05, -2.96, "back", 1.0); D.sconce(1.4, 2.05, -2.96, "back", 1.0);
    things.add(boxGeo(V(-1.85, 0, -2.6), V(-1.2, 0.78, -2.15)), lam("gsBdTbl", () => ({ color: "#6a4228" })));
    D.oilLamp(-1.35, 0.78, -2.3, 1.2);
    D.jar(-1.75, 0.78, -2.45, 1.1, "#9ac870"); D.jar(-1.58, 0.78, -2.5, 0.9, "#c8b860"); D.bottle(-1.62, 0.78, -2.25, 2);
    D.books(-1.5, 0.78, -2.5, 3, 0.5, 3);
    D.books(1.45, 0, -2.5, 6, -0.3, 6); D.books(1.75, 0, -2.4, 4, 0.6, 2);
    D.candle(0.85, 1.0, -2.88, 0.35);
    D.papers(0, 0, -0.6, 6, 1.6, 12);
    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
    this.live = new LiveCanvas(R, 1600, 1120, CW, CH, [BX0 + CW / 2, BY1 - CH / 2, BZ + 0.008]);
  }

  protected tick(_id: number, f: number) {
    this.live.redraw(`${Math.floor(f / 2)}`, (g, p: Pen) => {
      g.setTransform(1.6, 0, 0, 1.6, 0, 0);
      const smellU = ease.out(clamp01((f - (S10 + 4)) / 24));
      const xU = ease.out(clamp01((f - (TOD - 8)) / 14));
      const waterU = ease.spring(clamp01((f - (TRINKWASSER - 16)) / 22), 1.8, 5.0);

      // Centered header inside safe horizontal margins (`x = 500`)
      g.fillStyle = "#fbf6e4";
      g.font = "bold 50px Arial Black, sans-serif";
      g.textAlign = "center";
      g.fillText("WARUM STARB LONDON?", 500, 96);
      p.stroke([[160, 126], [840, 126]], 6, "#ffe24a");

      // Vertical divider
      p.stroke([[500, 165], [500, 610]], 6, "rgba(255,255,255,0.45)");

      // Left half: GESTANK green wave + red X!
      if (smellU > 0.05) {
        g.fillStyle = "#c2eb7a";
        g.font = "bold 40px Arial Black, sans-serif";
        g.fillText("GESTANK", 295, 225);
        for (let k = 0; k < 3; k++) {
          const pts: [number, number][] = [];
          for (let i = 0; i <= 10; i++) {
            const yy = 450 - i * 18 * smellU;
            pts.push([215 + k * 78 + Math.sin(i * 0.9 + f * 0.16 + k) * 14, yy]);
          }
          p.stroke(pts, 12, "#97cf48");
        }
      }
      if (xU > 0.05) {
        p.stroke([[210, 270], [210 + 170 * xU, 270 + 190 * xU]], 22, "#ff4f42");
        p.stroke([[380, 270], [380 - 170 * xU, 270 + 190 * xU]], 22, "#ff4f42");
        g.fillStyle = "#ff9a8a";
        g.font = "bold 34px Arial Black, sans-serif";
        g.fillText("HARMLOS", 295, 535);
      }

      // Right half: TRINKWASSER blue drop + germ skull + crisp "TOD!"
      if (f >= TOD - 14) {
        const dropS = Math.max(0.08, waterU);
        g.fillStyle = "#8ce0ff";
        g.font = "bold 40px Arial Black, sans-serif";
        g.fillText("WASSER", 618, 225);
        p.poly(
          [
            [618, 360 - 95 * dropS],
            [618 + 64 * dropS, 370],
            [618, 370 + 68 * dropS],
            [618 - 64 * dropS, 370],
          ],
          "#4dc2f5",
          7,
        );
        // Grinning cholera germ inside droplet
        if (dropS > 0.45) {
          const w = Math.sin(f * 0.3) * 6;
          p.ell(618 + w, 375, 24, 24, "#275ea8", 5);
          p.dot(609 + w, 370, 5, "#ffffff");
          p.dot(627 + w, 370, 5, "#ffffff");
        }
      }
      if (f >= TRINKWASSER - LEAD) {
        g.fillStyle = "#ffe24a";
        g.font = "bold 44px Arial Black, sans-serif";
        g.fillText("CHOLERA!", 618, 538);
      }
    });
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);
    card(out, "pool|b10", 256, 256, fxPool(0.18), 0, 2.2, BZ + 0.03, 1.9, true);

    const pointR = f >= TOD - LEAD;
    out.places.push(
      personAt("ENG10", ENGINEER, 0.72, -2.28, {
        mode: "stand",
        expr: pointR ? "shock" : "stern",
        facing: -1,
        look: -0.65,
        blink: blinkAt(f, 7),
        arms: pointR ? ["point", "hip"] : ["hip", "hip"],
        headTilt: Math.round(Math.sin(f * 0.18) * 3),
        light: L,
        seed: 8,
      }),
    );
    contact(out, 0.72, 0, -2.28, 0.56);

    if (f >= TRINKWASSER - LEAD) {
      const sp = (f >> 1) % 3;
      card(out, `bd10_sp_${sp}`, 160, 160, drawSpark(sp), 0.72, 2.12, -2.45, 0.22, false, f * 0.3);
    }
    return out;
  }
}
