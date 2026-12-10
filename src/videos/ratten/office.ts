// Governor's office (shots 4, 7, and 13): walnut panelling, colonial walls, window onto Hanoi, mahogany desk with green blotter.
// Shot 4 (warm): Governor springs up proudly, 1-cent coin spins in 3D, stamp winds up high then SLAMS onto decree with sparks!
// Shot 7 (golden): Governor + Clerk cheer together in falling gold/confetti, then BOTH snap their heads toward the window ("?!")!
// Shot 13 (warm): Rat breeding crate report slams onto desk, Governor shakes fists shouting "STOPP!", stamp crushes the old offer!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { grainTex, panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, flatCard, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CLERK, GOVERNOR, drawBadge, drawCoin, drawDecree, drawRat, drawSlap, drawSpark, drawStamp } from "./draw";
import { addClock, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S4 = A(4), VERSPRICHT = beat(4, "verspricht"), CENT = beat(4, "Cent"), RATTE = beat(4, "Ratte");
const S7 = A(7), FEIERN = beat(7, "feiern"), DRAUSSEN = beat(7, "draußen"), KOMISCH = beat(7, "Komisches");
const S13 = A(13), ZUECHT = beat(13, "züchteten"), SOFORT = beat(13, "Sofort"), STOPP = beat(13, "stoppen");

const DESK_Y = 0.76, GX = 0.0, GZ = -1.78;

const CAMS: Record<number, ShotCam> = {
  4: {
    keys: [
      { f: S4, pos: [0.38, 1.62, 1.68], look: [0.02, 1.24, -1.35], fov: 44 },
      { f: VERSPRICHT - 4, dur: 14, pos: [0.18, 1.52, 1.18], look: [0.02, 1.22, -1.35], fov: 43 },
      { f: RATTE - 6, dur: 10, pos: [0.14, 1.48, 0.96], look: [0.02, 1.16, -1.25], fov: 44 },
    ],
    creep: 0.001,
    punch: [CENT, RATTE],
    kicks: [RATTE],
    cInf: [5.5, 6.5, 7.5],
  },
  7: {
    keys: [
      { f: S7, pos: [-0.25, 1.54, 1.85], look: [0.05, 1.32, -1.65], fov: 46 },
      { f: DRAUSSEN - 6, dur: 12, pos: [0.1, 1.55, 1.95], look: [0.32, 1.44, -2.0], fov: 48 },
      { f: KOMISCH - 4, dur: 10, pos: [0.14, 1.56, 1.92], look: [0.38, 1.46, -2.0], fov: 48 },
    ],
    creep: 0.0009,
    kicks: [KOMISCH],
    punch: [DRAUSSEN, KOMISCH],
    cInf: [5.5, 6.5, 7],
  },
  13: {
    keys: [
      { f: S13, pos: [-0.3, 1.58, 1.5], look: [0.04, 1.26, -1.55], fov: 44 },
      { f: ZUECHT, dur: 14, pos: [0.12, 1.52, 1.1], look: [0.04, 1.26, -1.55], fov: 44 },
      { f: SOFORT - 5, dur: 8, pos: [0.08, 1.48, 0.96], look: [0.04, 1.22, -1.4], fov: 44 },
    ],
    creep: 0.0009,
    kicks: [SOFORT, STOPP],
    punch: [STOPP],
    cInf: [5.5, 6.5, 7],
  },
};
export const officeCam = camOf(CAMS, PSHOTS);
export const officeDof = dofOf(CAMS);

const carpetTex = () =>
  ctex("rtOfCarpet", 512, 512, (g, r) => {
    g.fillStyle = "#b8682f";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(110,50,20,0.3)" : "rgba(240,165,98,0.28)";
      g.fillRect(r() * 512, r() * 512, 3, 3);
    }
  });

const flagTex = () =>
  ctex("rtFlag", 360, 240, (g) => {
    g.fillStyle = "#2c5498";
    g.fillRect(0, 0, 120, 240);
    g.fillStyle = "#fbf6ea";
    g.fillRect(120, 0, 120, 240);
    g.fillStyle = "#d93a2f";
    g.fillRect(240, 0, 120, 240);
    g.strokeStyle = "#5e3b24";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 350, 230);
  });

export class OfficeWorld extends RoomWorld {
  private winMat: THREE.MeshBasicMaterial;

  constructor(kit: Kit) {
    super(officeCam, PSHOTS);
    for (const id of [4, 7, 13]) this.seedSun(id, 125, 32);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("rtOfFloor", () => ({ map: carpetTex() })),
      low: lam("rtOfLow", () => ({ map: panelTex("#6b3f24") })),
      wall: lam("rtOfWall", () => ({ map: plasterTex("#e2dcc4") })),
      rail: lam("rtOfRail", () => ({ color: "#4d2d1b" })),
      ceil: lam("rtOfCeil", () => ({ map: plasterTex("#f3ecdc") })),
      desk: lam("rtOfDesk", () => ({ map: grainTex("#875232") })),
      deskD: lam("rtOfDeskD", () => ({ color: "#5e361d" })),
      blotter: lam("rtOfBlotter", () => ({ color: "#2f6c50" })),
      brass: lam("rtOfBrass", () => ({ color: "#e5b642" })),
      paper: lam("rtOfPaper", () => ({ color: "#f6efdb" })),
      flag: lam("rtOfFlag", () => ({ map: flagTex() })),
      winF: lam("rtOfWinF", () => ({ color: "#f1e8d4" })),
    };

    roomShell(walls, things, M, [[1.3, 2.7, 1.35, 2.5]], [2.5, 2.0]);
    for (const [a, b] of [
      [V(1.24, 1.29, -3.04), V(2.76, 1.37, -2.86)],
      [V(1.24, 2.48, -3.04), V(2.76, 2.56, -2.94)],
      [V(1.24, 1.35, -3.04), V(1.32, 2.5, -2.94)],
      [V(2.68, 1.35, -3.04), V(2.76, 2.5, -2.94)],
    ] as const) {
      things.add(boxGeo(a, b), M.winF);
    }

    this.winMat = new THREE.MeshBasicMaterial({ map: skyTex("day") });
    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), this.winMat);
    view.position.set(2.0, 1.9, -3.5);
    view.layers.set(NOINK);
    R.add(view);

    walls.add(boxGeo(V(-1.35, 1.55, -2.98), V(-0.3, 2.25, -2.94)), M.flag);
    addClock(things, walls, 0.35, 2.25, -2.96);

    things.add(boxGeo(V(-1.05, DESK_Y - 0.05, -1.45), V(1.05, DESK_Y, -0.62)), M.desk);
    things.add(boxGeo(V(-0.98, 0, -1.4), V(-0.55, DESK_Y - 0.05, -0.68)), M.deskD);
    things.add(boxGeo(V(0.55, 0, -1.4), V(0.98, DESK_Y - 0.05, -0.68)), M.deskD);
    things.add(boxGeo(V(-0.42, DESK_Y, -1.25), V(0.42, DESK_Y + 0.014, -0.78)), M.blotter);

    for (let i = 0; i < 6; i++) {
      things.add(boxGeo(V(-0.82, DESK_Y + i * 0.025, -1.32), V(-0.52, DESK_Y + (i + 1) * 0.024, -1.06)), M.paper);
    }
    const inkwell = new THREE.CylinderGeometry(0.05, 0.06, 0.07, 14);
    inkwell.translate(0.56, DESK_Y + 0.035, -0.95);
    things.add(inkwell, M.brass);

    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("chairDesk", GX, 0, -2.2, 1.05, Math.PI);
    P("pottedPlant", -1.9, 0, -2.55, 1.35);
    P("bookcaseClosedWide", -2.9, 0, -1.3, 1.6, Math.PI / 2);
    P("coatRackStanding", 2.95, 0, -2.4, 1.8);
    P("trashcan", 1.15, 0, -0.95, 0.36);
    P("lampRoundTable", -0.68, DESK_Y, -0.88, 0.42);
    placeProp(walls, glow, kit, "rugRectangle", 0, 0.004, -1.5, { w: 2.8 });

    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected tick(id: number, _f: number) {
    this.winMat.map = skyTex(id === 7 ? "golden" : "day");
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    if (id === 4) {
      const proud = f >= VERSPRICHT - LEAD;
      const slam = f >= RATTE - LEAD;
      const bounceY = proud && !slam ? ease.spring((f - (VERSPRICHT - LEAD)) / 18, 2.0, 5.0) : 1;
      out.places.push(
        personAt("GOV4", GOVERNOR, GX, GZ, {
          mode: "stand",
          expr: slam ? "laugh" : proud ? "grin" : "smile",
          facing: 0,
          look: 0.1,
          blink: !slam && blinkAt(f, 3),
          arms: slam ? ["up", "hip"] : proud ? ["point", "hip"] : ["hip", "hip"],
          tilt: q(-4 * (1 - bounceY)),
          light: L,
          seed: 3,
        }),
      );
      flatCard(out, "decree_4", 320, 220, drawDecree("DEKRET", "1 CENT!"), 0.02, DESK_Y + 0.018, -1.0, 0.48, 0.06);

      // Rotating gold 1-cent coin spins in front of Governor!
      if (f >= CENT - LEAD) {
        const cs = ease.back((f - (CENT - LEAD)) / 7, 2.2);
        const spin = Math.round(Math.cos((f - CENT) * 0.25) * 10) / 10;
        card(out, `coin_4_${spin}`, 200, 200, drawCoin("1¢", spin), 0.28, 1.32, -1.35, 0.26 * Math.max(0.1, cs));
      }

      // Stamp winds up smoothly then SLAMS down with impact rays!
      const u = clamp01((f - (RATTE - 14)) / 14);
      const lift = u < 0.3 ? ease.anticip(u / 0.3, 0.18) : 1 - ease.out((u - 0.3) / 0.7);
      const sy = DESK_Y + 0.16 + Math.max(0, 1 - ease.out(clamp01((f - (RATTE - 9)) / 9))) * 0.65 - 0.05 * Math.min(0, lift);
      card(out, "stamp_4", 260, 260, drawStamp, 0.05, sy, -0.92, 0.32);
      if (f >= RATTE - 1 && f < RATTE + 12) {
        card(out, "slap_4", 320, 220, drawSlap, 0.05, DESK_Y + 0.24, -0.88, 0.56);
      }
      return out;
    }

    if (id === 7) {
      // Governor & Clerk celebrate together, then both snap their heads toward the window seeing tailless silhouettes!
      const lookOut = f >= DRAUSSEN - LEAD;
      const pause = f >= KOMISCH - LEAD;
      out.places.push(
        personAt("GOV7", GOVERNOR, -0.28, -1.78, {
          mode: "stand",
          expr: pause ? "shock" : lookOut ? "neutral" : "laugh",
          facing: lookOut ? 1 : 0,
          look: lookOut ? 0.9 : 0.1,
          blink: !pause && blinkAt(f, 3),
          arms: pause ? ["cheek", "hip"] : lookOut ? ["hip", "hip"] : ["up", "up"],
          headTilt: pause ? -6 : Math.round(Math.sin(f * 0.22) * 3),
          light: L,
          seed: 3,
        }),
      );
      out.places.push(
        personAt("CLERK7", CLERK, 0.42, -1.85, {
          mode: "stand",
          expr: pause ? "shock" : lookOut ? "neutral" : "grin",
          facing: 1,
          look: lookOut ? 0.9 : -0.2,
          blink: !pause && blinkAt(f, 5),
          arms: pause ? ["cheek", "hip"] : lookOut ? ["hang", "hip"] : ["wave", "hip"],
          wave: Math.sin(f * 0.3) * 0.3,
          light: L,
          seed: 7,
        }),
      );
      contact(out, -0.28, 0, -1.78, 0.56);
      contact(out, 0.42, 0, -1.85, 0.54);

      if (f >= FEIERN && !lookOut) {
        for (let k = 0; k < 5; k++) {
          const cfY = 2.15 - (((f - FEIERN + k * 7) % 30) / 30) * 1.4;
          card(out, `conf_${k % 2}`, 200, 200, drawCoin("★", 1), -0.45 + k * 0.24, cfY, -1.45, 0.14);
        }
      }

      // Scurrying tailless rat spotted outside the window frame!
      if (lookOut) {
        const rx = 1.4 + clamp01((f - (DRAUSSEN - 6)) / 40) * 0.65;
        card(out, "win_rat", 320, 240, drawRat({ tail: "none", pose: "scurry", expr: "smug" }), rx, 1.58, -3.2, 0.44);
      }
      if (pause) {
        const bs = Math.max(0.1, ease.back((f - (KOMISCH - LEAD)) / 7, 2.2));
        card(out, "q_7", 320, 220, drawBadge("?!", "#ffe24a"), 0.25, 1.92, -1.7, 0.46 * bs);
      }
      return out;
    }

    // Shot 13: "Manche züchteten im Hinterhof sogar nach, bis Beamte rufen: ‚Sofort alles stoppen!‘"
    const pan = f >= SOFORT - LEAD;
    const slam = f >= STOPP - LEAD;
    const shake = pan ? Math.sin(f * 1.5) * 3 : 0;
    out.places.push(
      personAt("GOV13", GOVERNOR, GX, GZ, {
        mode: "stand",
        expr: pan ? "shock" : "nervous",
        facing: 0,
        look: 0,
        blink: false,
        arms: pan ? ["up", "up"] : ["cheek", "cheek"],
        headTilt: Math.round(shake - 4),
        light: L,
        seed: 3,
      }),
    );

    // Breeding report bounces onto desk on "züchteten"
    const repU = ease.back(clamp01((f - (ZUECHT - 6)) / 10), 1.8);
    flatCard(out, slam ? "dec_stop" : "dec_zucht", 320, 220,
      drawDecree(slam ? "PRÄMIE" : "RATTEN-ZUCHT!", slam ? "STOPP!" : "ALARM!", true),
      0.02, DESK_Y + 0.018, -1.0, 0.5 * Math.max(0.1, repU), -0.05);

    if (pan) {
      const bs = Math.max(0.1, ease.back((f - (SOFORT - LEAD)) / 6, 2.2));
      card(out, "badge_stop", 320, 220, drawBadge("STOPP!", "#d93a2f", "#ffffff"), 0.3, 1.68, -1.4, 0.48 * bs);
      const sp = (f >> 1) % 3;
      card(out, `s13_sp_${sp}`, 160, 160, drawSpark(sp), -0.35, 1.68, -1.45, 0.25, false, f * 0.4);
    }
    return out;
  }
}
