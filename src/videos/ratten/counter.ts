// Municipal payout hall / service counter (shots 5 and 14): mint plaster walls, oak counter, brass teller bars,
// open cashbox, tipping balance scale and hanging enamel lamp.
// Shot 5 (warm): green stink clouds chase Clerk back from whole rat -> he brightens as 3 jars of tails plop onto counter!
// Shot 14 (warm): final deadpan payoff — last 1-cent coin arcs out into empty cashbox as crowned fat rat snags it & tips crown!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { grainTex, panelTex, plasterTex } from "../pigeon/ptex";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, card, flatCard, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CLERK, drawCoin, drawDecree, drawRat, drawSpark, drawStink, drawTailJar } from "./draw";
import { addClock, addPendant, arc3 } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S5 = A(5), STINK = beat(5, "stinkende"), KADAVER = beat(5, "Kadaver"), REICHT = beat(5, "reicht"), SCHWANZ = beat(5, "Schwanz");
const S14 = A(14), BEZAHLT = beat(14, "bezahlte"), PLAGE = beat(14, "Rattenplage");

const CY = 0.9;

const CAMS: Record<number, ShotCam> = {
  5: {
    keys: [
      { f: S5, pos: [-0.36, 1.56, 1.55], look: [0.0, 1.18, -1.2], fov: 44 },
      { f: STINK, dur: 12, pos: [0.16, 1.48, 1.25], look: [-0.05, 1.16, -1.1], fov: 44 },
      { f: REICHT - 6, dur: 10, pos: [0.05, 1.44, 1.15], look: [0.0, 1.12, -1.05], fov: 44 },
    ],
    creep: 0.0008,
    punch: [KADAVER, SCHWANZ],
    kicks: [SCHWANZ],
    cInf: [5, 5.5, 6.5],
  },
  14: {
    keys: [
      { f: S14, pos: [-0.22, 1.5, 1.25], look: [-0.08, 1.16, -1.05], fov: 44 },
      { f: BEZAHLT, dur: 14, pos: [-0.06, 1.42, 0.98], look: [-0.12, 1.14, -1.05], fov: 43 },
      { f: PLAGE - 6, dur: 12, pos: [-0.05, 1.38, 0.88], look: [-0.12, 1.12, -1.05], fov: 43 },
    ],
    creep: 0.0008,
    punch: [BEZAHLT, PLAGE],
    cInf: [5.5, 6, 7],
  },
};
export const counterCam = camOf(CAMS, PSHOTS);
export const counterDof = dofOf(CAMS);

const linoTex = () =>
  ctex("rtCtLino", 512, 512, (g) => {
    const s = 64;
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        g.fillStyle = (i + j) % 2 ? "#7a9e88" : "#d8ccb0";
        g.fillRect(i * s, j * s, s, s);
      }
    }
  });

export class CounterWorld extends RoomWorld {
  constructor(kit: Kit) {
    super(counterCam, PSHOTS);
    for (const id of [5, 14]) this.seedSun(id, 125, 30);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("rtCtFloor", () => ({ map: linoTex() })),
      low: lam("rtCtLow", () => ({ map: panelTex("#7b4d2e") })),
      wall: lam("rtCtWall", () => ({ map: plasterTex("#bed5c4") })),
      rail: lam("rtCtRail", () => ({ color: "#4c2e1c" })),
      ceil: lam("rtCtCeil", () => ({ map: plasterTex("#f2ead7") })),
      wood: lam("rtCtWood", () => ({ map: grainTex("#8f5a38") })),
      trim: lam("rtCtTrim", () => ({ color: "#5e361d" })),
      brass: lam("rtCtBrass", () => ({ color: "#e0b340" })),
      iron: lam("rtCtIron", () => ({ color: "#3d4652" })),
      void: lam("rtCtVoid", () => ({ color: "#201e28" })),
    };

    roomShell(walls, things, M, [], [2.6, 2.0]);
    addClock(things, walls, -0.95, 2.25, -2.96);

    things.add(boxGeo(V(-1.5, 0, -1.3), V(1.5, CY - 0.05, -0.78)), M.trim);
    things.add(boxGeo(V(-1.56, CY - 0.05, -1.36), V(1.56, CY, -0.72)), M.wood);
    for (const bx of [-1.25, 1.25]) {
      things.add(boxGeo(V(bx - 0.03, CY, -0.9), V(bx + 0.03, CY + 0.9, -0.84)), M.brass);
    }
    things.add(boxGeo(V(-1.28, CY + 0.87, -0.9), V(1.28, CY + 0.93, -0.84)), M.brass);

    things.add(boxGeo(V(-0.18, CY, -1.16), V(0.24, CY + 0.14, -0.88)), M.iron);
    things.add(boxGeo(V(-0.15, CY + 0.04, -1.13), V(0.21, CY + 0.15, -0.91)), M.void);
    things.add(boxGeo(V(-0.18, CY + 0.14, -1.18), V(0.24, CY + 0.34, -1.14)), M.iron);

    addPendant(things, R, 0, 2.48, -1.1, "#2f7a5a");

    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("bookcaseClosedDoors", -2.2, 0, -2.55, 1.65);
    P("bookcaseOpen", 2.1, 0, -2.55, 1.85);
    P("pottedPlant", -1.65, 0, -0.6, 1.25);
    P("coatRackStanding", 1.85, 0, -2.4, 1.8);
    P("chair", 0.0, 0, -2.05, 0.95);

    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    if (id === 5) {
      const clean = f >= REICHT - LEAD;
      const stinky = f >= STINK - LEAD && !clean;
      out.places.push(
        personAt("CLERK5", CLERK, -0.25, -1.75, {
          mode: "stand",
          expr: clean ? "grin" : stinky ? "pained" : "neutral",
          facing: 0,
          look: clean ? 0.2 : -0.35,
          blink: blinkAt(f, 5),
          arms: clean ? ["thumb", "hip"] : stinky ? ["cheek", "wave"] : ["hip", "hip"],
          tilt: stinky ? -6 : 0,
          light: L,
          seed: 7,
        }),
      );

      // Stinking knockout rat slides away leftward as Clerk pushes it off!
      if (!clean) {
        const pushU = clamp01((f - (REICHT - 14)) / 12);
        const rx = -0.36 - pushU * 0.95;
        card(out, "whole_rat5", 320, 240, drawRat({ pose: "faint", expr: "x" }), rx, CY + 0.14, -1.0, 0.38);
        const ph = (f % 16) / 16;
        card(out, `stink_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), rx, CY + 0.45, -1.0, 0.28);
      }

      // Three glass tail jars plop sequentially onto counter + spinning 1¢ coin!
      if (clean) {
        [-0.32, 0.02, 0.34].forEach((jx, idx) => {
          const ju = clamp01((f - (REICHT - LEAD + idx * 5)) / 10);
          if (ju > 0.01) {
            const dropY = CY + 0.2 + (1 - ease.spring(ju, 2.2, 5.0)) * 0.42;
            card(out, `jar_${idx}`, 240, 320, drawTailJar(idx === 2 ? "100x" : "SCHWÄNZE"), jx, dropY, -0.97, 0.25);
          }
        });
        if (f >= SCHWANZ - LEAD) {
          const spin = Math.round(Math.cos(f * 0.24) * 10) / 10;
          const s3 = Math.max(0.1, ease.back((f - (SCHWANZ - LEAD)) / 7, 2.2));
          card(out, `coin_5_${spin}`, 200, 200, drawCoin("1¢", spin), 0.22, CY + 0.16, -0.8, 0.19 * s3);
        }
      }
      return out;
    }

    // Shot 14 final payoff: last coin arcs out of Clerk's tired hand right to smug crowned rat sitting on cashbox!
    const coinU = clamp01((f - (BEZAHLT - 8)) / 16);
    const hasRat = f >= BEZAHLT - 2;
    out.places.push(
      personAt("CLERK14", CLERK, -0.42, -1.78, {
        mode: "stand",
        expr: "neutral",
        facing: 1,
        look: 0.35,
        blink: blinkAt(f, 8) ? 1 : 0.45,
        arms: coinU > 0.1 && coinU < 0.85 ? ["reach", "hip"] : ["hip", "hip"],
        light: L,
        seed: 7,
      }),
    );

    flatCard(out, "empty_receipt", 320, 220, drawDecree("KASSE LEER", "0 CENT", true), -0.48, CY + 0.015, -0.96, 0.38, -0.2);

    // Flying coin parabola from Clerk toward cashbox!
    if (coinU > 0.01 && coinU < 0.96) {
      const cp = arc3([-0.25, CY + 0.35, -1.2], [0.14, CY + 0.28, -0.95], 0.35, ease.out(coinU));
      card(out, "fly_coin14", 200, 200, drawCoin("1¢"), cp[0], cp[1], cp[2], 0.2);
    }

    const kingS = Math.max(0.2, ease.back((f - S14) / 10, 1.8));
    const bob = f >= PLAGE - LEAD ? Math.abs(Math.sin(f * 0.24)) * 0.05 : 0;
    card(
      out,
      hasRat ? "king_rat_coin" : "king_rat_wait",
      320,
      240,
      drawRat({ tail: "curly", pose: "stand", expr: "smug", coin: hasRat, crown: true }),
      0.04,
      CY + 0.28 + bob,
      -0.98,
      0.56 * kingS,
    );
    if (f >= PLAGE - LEAD) {
      const sp = (f >> 1) % 3;
      card(out, `k14_sp_${sp}`, 160, 160, drawSpark(sp), 0.22, CY + 0.56, -0.9, 0.2, false, f * 0.25);
    }
    return out;
  }
}
