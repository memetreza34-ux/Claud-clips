// Engineer Bazalgette's Victorian drafting office (shot 9 — "Moment..."): walnut wainscot, blueprint desk,
// brass compass & inkwell, ticking wall clock, giant "?" mystery badge as Bazalgette questions Parliament's motive!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { grainTex, panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, flatCard, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { ENGINEER, BADGES, drawBadge, drawBlueprint, drawStink } from "./draw";
import { addClock, addPendant, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S9 = A(9), MOMENT = beat(9, "Moment"), GERUCH = beat(9, "Geruch"), WEGHABEN = beat(9, "weghaben");
const DESK_Y = 0.76;

const CAMS: Record<number, ShotCam> = {
  9: {
    keys: [
      { f: S9, pos: [-0.24, 1.56, 1.75], look: [0.02, 1.28, -1.55], fov: 45 },
      { f: GERUCH - 6, dur: 14, pos: [-0.08, 1.52, 1.52], look: [0.02, 1.28, -1.55], fov: 45 },
      { f: WEGHABEN - 8, dur: 12, pos: [0.02, 1.48, 1.38], look: [0.02, 1.26, -1.5], fov: 44 },
    ],
    creep: 0.0009,
    punch: [MOMENT, WEGHABEN],
    kicks: [MOMENT],
    cInf: [5.5, 6.5, 7],
  },
};
export const officeCam = camOf(CAMS, PSHOTS);
export const officeDof = dofOf(CAMS);

const carpetTex = () =>
  ctex("gsOfCarp", 256, 256, (g, r) => {
    g.fillStyle = "#98582e";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(80,40,20,0.28)" : "rgba(220,160,96,0.24)";
      g.fillRect(r() * 256, r() * 256, 3, 3);
    }
  });

export class OfficeWorld extends RoomWorld {
  constructor(kit: Kit) {
    super(officeCam, PSHOTS);
    this.seedSun(9, 126, 32);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("gsOfFl", () => ({ map: carpetTex() })),
      low: lam("gsOfLow", () => ({ map: panelTex("#6b3f24") })),
      wall: lam("gsOfWal", () => ({ map: plasterTex("#e2dcc4") })),
      rail: lam("gsOfRl", () => ({ color: "#4d2d1b" })),
      ceil: lam("gsOfCl", () => ({ map: plasterTex("#f3ecdc") })),
      desk: lam("gsOfDsk", () => ({ map: grainTex("#875232") })),
      deskD: lam("gsOfDskD", () => ({ color: "#5e361d" })),
      blotter: lam("gsOfBlt", () => ({ color: "#2f6c50" })),
      brass: lam("gsOfBrs", () => ({ color: "#e5b642" })),
      winF: lam("gsOfWF", () => ({ color: "#f1e8d4" })),
    };

    roomShell(walls, things, M, [[1.35, 2.75, 1.35, 2.5]], [2.5, 2.0]);
    for (const [a, b] of [
      [V(1.28, 1.29, -3.04), V(2.82, 1.37, -2.86)],
      [V(1.28, 2.48, -3.04), V(2.82, 2.56, -2.94)],
    ] as const) things.add(boxGeo(a, b), M.winF);

    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: skyTex("golden") }));
    view.position.set(2.05, 1.9, -3.5);
    view.layers.set(NOINK);
    R.add(view);

    addClock(things, walls, -0.55, 2.22, -2.96);

    // Drafting desk cleanly centered
    things.add(boxGeo(V(-1.05, DESK_Y - 0.05, -1.45), V(1.05, DESK_Y, -0.62)), M.desk);
    things.add(boxGeo(V(-0.98, 0, -1.4), V(-0.55, DESK_Y - 0.05, -0.68)), M.deskD);
    things.add(boxGeo(V(0.55, 0, -1.4), V(0.98, DESK_Y - 0.05, -0.68)), M.deskD);
    things.add(boxGeo(V(-0.46, DESK_Y, -1.25), V(0.46, DESK_Y + 0.014, -0.78)), M.blotter);
    addPendant(things, R, 0, 2.56, -1.15, "#2f7a5a");

    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("bookcaseClosedWide", -2.8, 0, -1.6, 1.65, Math.PI / 2);
    P("pottedPlant", -2.2, 0, -2.55, 1.35);
    P("chairDesk", 0.0, 0, -2.18, 1.02, Math.PI);
    P("coatRackStanding", 2.8, 0, -2.4, 1.8);

    const D = dress(things, glow, R);
    // the engineer's drawing office: shelves of books and pipe samples, a framed plan, lamps, scrolls, clay pipes
    D.shelf(-1.95, -0.9, 1.45, -3.0, 8, "books"); D.shelf(-1.95, -0.9, 1.95, -3.0, 9, "jars");
    D.picture(0.55, 2.45, -2.97, 0.5, 0.36, 2);
    D.sconce(0.95, 1.8, -2.96);
    D.oilLamp(-0.75, 0.76, -0.85, 1.1);
    D.books(0.75, 0.76, -1.2, 3, 0.2, 4);
    D.papers(-0.35, 0.775, -0.8, 4, 0.3, 5);
    D.candle(0.86, 0.76, -0.8, 0.4);
    D.pipe([1.0, 0.07, -2.0], [1.7, 0.07, -1.6], 0.07, "#9a5a40");
    D.pipe([1.05, 0.2, -1.95], [1.62, 0.2, -1.66], 0.06, "#9a5a40");
    D.crate(-1.45, 0, -2.0, 0.5, 0.4, 0.45, 0.3);
    D.pipe([-1.62, 0.44, -2.1], [-1.3, 0.44, -1.85], 0.035, "#efe4c8"); D.pipe([-1.6, 0.5, -1.95], [-1.28, 0.5, -2.05], 0.03, "#e8dcc0");
    D.papers(0.2, 0, 0.3, 6, 1.0, 11);
    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    const quiz = f >= MOMENT - LEAD;
    const smell = f >= GERUCH - LEAD;
    out.places.push(
      personAt("ENG9", ENGINEER, 0.04, -1.78, {
        mode: "stand",
        expr: smell ? "dazed" : quiz ? "stern" : "neutral",
        facing: 0,
        look: smell ? -0.35 : 0.1,
        blink: blinkAt(f, 4),
        arms: smell ? ["cheek", "reach"] : ["cheek", "hip"],
        headTilt: Math.round(Math.sin(f * 0.28) * 4) - 5,
        light: L,
        seed: 8,
      }),
    );

    // Sewer blueprint lies cleanly flat ON green blotter
    flatCard(out, "of9_bp", 260, 240, drawBlueprint, 0.06, DESK_Y + 0.02, -1.02, 0.56, -0.05);

    // Waving stink puff rises gently above left desk corner (clear of Engineer's face!)
    if (smell) {
      const ph = (f % 16) / 16;
      card(out, `of9_st_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), -0.45, 1.24 + 0.04 * Math.sin(f * 0.2), -1.25, 0.36);
    }

    // Giant pulsing "?" bubble above head on "Moment..."
    const qs = Math.max(0.15, ease.back((f - (MOMENT - LEAD)) / 7, 2.2));
    const pulse = 1 + 0.08 * Math.sin(f * 0.45);
    if (BADGES) card(out, "of9_q", 320, 220, drawBadge("?", "#ffe24a"), 0.04, 1.98, -1.58, 0.44 * qs * pulse, false, 0.05 * Math.sin(f / 6));
    return out;
  }
}
