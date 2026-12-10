// Colonial cafe / dining hall (shot 9 — the "Moment..." mystery question): checkered tiles, apron cafe table,
// steaming teacup that slips & falls from shocked patron's hand as a tailless band-aided rat casually hops beside him,
// topped with a pulsing giant "?" speech badge.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, ease, clamp01, q, LEAD } from "../../lib/room";
import { GUEST, drawBadge, drawMug, drawRat } from "./draw";
import { addClock, addPendant, arc3, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S9 = A(9), MOMENT = beat(9, "Moment"), WARUM = beat(9, "warum"), LEBEN = beat(9, "leben"), NOCH = beat(9, "noch");

const CAMS: Record<number, ShotCam> = {
  9: {
    keys: [
      { f: S9, pos: [-0.25, 1.48, 1.7], look: [0.06, 1.15, -1.4], fov: 45 },
      { f: WARUM - 4, dur: 12, pos: [0.16, 1.4, 1.5], look: [0.02, 1.12, -1.35], fov: 45 },
      { f: LEBEN - 4, dur: 10, pos: [0.04, 1.48, 1.38], look: [0.04, 1.18, -1.38], fov: 44 },
    ],
    creep: 0.0008,
    kicks: [MOMENT, LEBEN],
    punch: [MOMENT, NOCH],
    cInf: [5.5, 6.5, 7],
  },
};
export const kitchenCam = camOf(CAMS, PSHOTS);
export const kitchenDof = dofOf(CAMS);

const floorTex = () =>
  ctex("rtKitFloor", 512, 512, (g) => {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? "#c25e3b" : "#f2e1c2";
        g.fillRect(i * 128, j * 128, 128, 128);
      }
    }
    g.strokeStyle = "rgba(65,42,35,0.45)";
    g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(i * 128, 0);
      g.lineTo(i * 128, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i * 128);
      g.lineTo(512, i * 128);
      g.stroke();
    }
  });

const tableclothTex = () =>
  ctex("rtGingham", 256, 256, (g) => {
    g.fillStyle = "#fbf4e8";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(212,56,50,0.52)";
    for (let i = 0; i < 256; i += 32) {
      g.fillRect(i, 0, 16, 256);
      g.fillRect(0, i, 256, 16);
    }
  });

export class KitchenWorld extends RoomWorld {
  constructor(kit: Kit) {
    super(kitchenCam, PSHOTS);
    this.seedSun(9, 125, 30);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("rtKitFloor", () => ({ map: floorTex() })),
      low: lam("rtKitLow", () => ({ map: panelTex("#4d7a70") })),
      wall: lam("rtKitWall", () => ({ map: plasterTex("#f3caa1") })),
      rail: lam("rtKitRail", () => ({ color: "#4d2f22" })),
      ceil: lam("rtKitCeil", () => ({ map: plasterTex("#fbf1df") })),
      wood: lam("rtKitWood", () => ({ color: "#8a5634" })),
      cloth: lam("rtKitCloth", () => ({ map: tableclothTex() })),
      winF: lam("rtKitWinF", () => ({ color: "#fbf2df" })),
    };

    roomShell(walls, things, M, [[-2.0, -0.7, 1.35, 2.45]], [3.0, 2.4]);
    for (const [a, b] of [
      [V(-2.06, 1.29, -3.04), V(-0.64, 1.37, -2.86)],
      [V(-2.06, 2.42, -3.04), V(-0.64, 2.52, -2.94)],
      [V(-2.06, 1.35, -3.04), V(-1.98, 2.45, -2.94)],
      [V(-0.72, 1.35, -3.04), V(-0.64, 2.45, -2.94)],
    ] as const) {
      things.add(boxGeo(a, b), M.winF);
    }

    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: skyTex("golden") }));
    view.position.set(-1.35, 1.9, -3.5);
    view.layers.set(NOINK);
    R.add(view);

    things.add(boxGeo(V(1.2, 0, -2.95), V(2.9, 0.92, -2.25)), M.wood);
    addClock(things, walls, 0.85, 2.15, -2.96);

    const TX = -0.35, TZ = -1.25;
    things.add(boxGeo(V(TX - 0.55, 0.72, TZ - 0.42), V(TX + 0.55, 0.78, TZ + 0.42)), M.cloth);
    for (const [dx, dz] of [[-0.45, -0.34], [0.45, -0.34], [-0.45, 0.34], [0.45, 0.34]]) {
      things.add(boxGeo(V(TX + dx - 0.03, 0, TZ + dz - 0.03), V(TX + dx + 0.03, 0.72, TZ + dz + 0.03)), M.wood);
    }

    addPendant(things, R, TX, 2.28, TZ, "#d89c2e");

    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("chair", TX - 0.82, 0, TZ, 0.92, Math.PI / 2);
    P("chair", TX + 0.82, 0, TZ, 0.92, -Math.PI / 2);
    P("pottedPlant", -3.1, 0, -2.55, 1.35);
    P("bookcaseClosedDoors", -3.45, 0, -0.9, 1.5, Math.PI / 2);
    P("coatRackStanding", 3.15, 0, -2.5, 1.8);
    P("pottedPlant", 1.15, 0, -0.25, 1.3);

    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    const mugFallU = clamp01((f - (MOMENT - 2)) / 14);
    const shockHead = f >= WARUM - LEAD ? -8 + Math.round(Math.sin(f * 0.4) * 3) : 6;
    out.places.push(
      personAt("GUEST9", GUEST, 0.34, -1.52, {
        mode: "stand",
        expr: f >= LEBEN - LEAD ? "shock" : "dazed",
        facing: -1,
        look: -0.7,
        blink: false,
        arms: f >= WARUM - LEAD ? ["up", "cheek"] : ["reach", "hip"],
        headTilt: shockHead,
        light: L,
        seed: 9,
      }),
    );
    contact(out, 0.34, 0, -1.52, 0.56);

    // Dropped ceramic coffee mug tumbles smoothly onto table and tilts cleanly!
    const mugPos = arc3([0.08, 1.15, -1.32], [-0.02, 0.85, -1.16], 0.08, ease.out(mugFallU));
    const mugRot = mugFallU * 1.1 + (mugFallU > 0.85 ? Math.sin((f - MOMENT) * 0.6) * 0.1 * (1 - clamp01((f - (MOMENT + 14)) / 12)) : 0);
    card(out, "k9_mug", 160, 160, drawMug, mugPos[0], mugPos[1], mugPos[2], 0.22, false, mugRot);

    // Casual tailless band-aided rat bounces cheerfully right on top of the cafe table!
    const hop = f >= LEBEN - 6 ? Math.abs(Math.sin(f * 0.36)) * 0.14 : 0;
    card(out, "rat_table9", 320, 240, drawRat({ tail: "none", pose: "stand", expr: "smug" }), -0.3, 0.94 + hop, -1.2, 0.44);

    // Giant pulsing "?" speech bubble above patron!
    const qs = Math.max(0.1, ease.back((f - (MOMENT - LEAD)) / 8, 2.2));
    const pulse = 1 + 0.08 * Math.sin((f - MOMENT) * 0.45);
    card(out, "badge_q9", 320, 220, drawBadge("?", "#ffe24a"), 0.26, 1.92, -1.46, 0.46 * qs * pulse, false, 0.06 * Math.sin(f / 6));
    return out;
  }
}
