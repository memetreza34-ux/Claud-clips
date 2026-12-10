// Grand Gothic Parliament hall with towering arched windows & long voting table (shots 6 and 8):
// Shot 6 (golden): High Gothic windows slam open as emerald stink clouds blast inside, blowing white parchment sheets across desk!
// Shot 8 (warm): Emergency act flies onto table, MPs cheer as golden £ coins shower down on "3 Millionen Pfund" & "GENEHMIGT!" slams!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { grainTex, panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, flatCard, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { MP, MP_ALT, BADGES, drawBadge, drawBill, drawCoin, drawPuff, drawSpark, drawStink } from "./draw";
import { addPendant, arc3, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S6 = A(6), GESTANK = beat(6, "Gestank"), WUCHT = beat(6, "Wucht"), FENSTER = beat(6, "Fenster"), ZIEHT = beat(6, "zieht");
const S8 = A(8), ACHTZEHN = beat(8, "achtzehn"), BEWILLIGT = beat(8, "bewilligt"), MILLIONEN = beat(8, "Millionen"), TUNNEL = beat(8, "Kanaltunnel");

const CAMS: Record<number, ShotCam> = {
  6: {
    keys: [
      { f: S6, pos: [-0.26, 1.62, 1.98], look: [0.02, 1.38, -1.9], fov: 48 },
      { f: WUCHT - 4, dur: 12, pos: [-0.1, 1.56, 1.72], look: [0.0, 1.38, -1.9], fov: 48 },
      { f: FENSTER - 6, dur: 12, pos: [0.02, 1.52, 1.55], look: [0.0, 1.35, -1.85], fov: 47 },
    ],
    creep: 0.0009,
    punch: [WUCHT, ZIEHT],
    kicks: [WUCHT],
    cInf: [5.5, 6.5, 7],
  },
  8: {
    keys: [
      { f: S8, pos: [0.22, 1.58, 1.92], look: [-0.02, 1.24, -1.55], fov: 46 },
      { f: BEWILLIGT - 6, dur: 12, pos: [0.08, 1.52, 1.68], look: [0.0, 1.22, -1.5], fov: 46 },
      { f: MILLIONEN - 6, dur: 12, pos: [0.0, 1.48, 1.52], look: [0.0, 1.22, -1.45], fov: 45 },
    ],
    creep: 0.0009,
    punch: [MILLIONEN, TUNNEL],
    kicks: [MILLIONEN],
    cInf: [5.5, 6.5, 7],
  },
};
export const hallCam = camOf(CAMS, PSHOTS);
export const hallDof = dofOf(CAMS);

const floorTex = () =>
  ctex("gsHlFl", 512, 512, (g) => {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? "#c29258" : "#8c5c38";
        g.fillRect(i * 128, j * 128, 128, 128);
      }
    }
  });

export class HallWorld extends RoomWorld {
  private winMat: THREE.MeshBasicMaterial;
  private shutterL: THREE.Mesh;
  private shutterR: THREE.Mesh;

  constructor(kit: Kit) {
    super(hallCam, PSHOTS);
    for (const id of [6, 8]) this.seedSun(id, 128, 32);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("gsHlFl", () => ({ map: floorTex() })),
      low: lam("gsHlLow", () => ({ map: panelTex("#6b3f24") })),
      wall: lam("gsHlWal", () => ({ map: plasterTex("#ebd8b8") })),
      rail: lam("gsHlRl", () => ({ color: "#4d2f1e" })),
      ceil: lam("gsHlCl", () => ({ map: plasterTex("#f6ecd7") })),
      desk: lam("gsHlDsk", () => ({ map: grainTex("#875232") })),
      blotter: lam("gsHlBlt", () => ({ color: "#2b6b4d" })),
      winF: lam("gsHlWF", () => ({ color: "#e8dfc8" })),
      shut: lam("gsHlSh", () => ({ color: "#804e2e" })),
    };

    roomShell(walls, things, M, [[-0.85, 0.85, 1.32, 2.75]], [2.5, 2.0]);
    for (const [a, b] of [
      [V(-0.92, 1.26, -3.04), V(0.92, 1.34, -2.86)],
      [V(-0.92, 2.72, -3.04), V(0.92, 2.82, -2.94)],
      [V(-0.92, 1.32, -3.04), V(-0.82, 2.74, -2.94)],
      [V(0.82, 1.32, -3.04), V(0.92, 2.74, -2.94)],
    ] as const) things.add(boxGeo(a, b), M.winF);

    this.winMat = new THREE.MeshBasicMaterial({ map: skyTex("golden") });
    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), this.winMat);
    view.position.set(0.0, 2.0, -3.5);
    view.layers.set(NOINK);
    R.add(view);

    // Tall animated window casements swinging inward!
    const sGeoL = new THREE.BoxGeometry(0.82, 1.36, 0.06);
    sGeoL.translate(0.41, 0, 0);
    this.shutterL = new THREE.Mesh(sGeoL, M.shut);
    this.shutterL.position.set(-0.82, 2.04, -2.94);
    R.add(this.shutterL);

    const sGeoR = new THREE.BoxGeometry(0.82, 1.36, 0.06);
    sGeoR.translate(-0.41, 0, 0);
    this.shutterR = new THREE.Mesh(sGeoR, M.shut);
    this.shutterR.position.set(0.82, 2.04, -2.94);
    R.add(this.shutterR);

    // Council oak table
    things.add(boxGeo(V(-1.15, 0, -1.45), V(1.15, 0.74, -0.72)), M.desk);
    things.add(boxGeo(V(-0.48, 0.74, -1.3), V(0.48, 0.755, -0.84)), M.blotter);
    addPendant(things, R, 0, 2.66, -1.25, "#d89c2e");

    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("bookcaseClosedDoors", -2.5, 0, -2.4, 1.8);
    P("bookcaseOpen", 2.5, 0, -2.4, 1.85);
    P("pottedPlant", -2.1, 0, -2.5, 1.3);

    const D = dress(things, glow, R);
    // the council room: wall lamps, paintings, shelves, a desk covered in work
    D.sconce(-1.3, 1.85, -2.96); D.sconce(1.3, 1.85, -2.96);
    D.picture(-1.75, 2.55, -2.97, 0.5, 0.38, 0); D.picture(1.75, 2.55, -2.97, 0.5, 0.38, 1);
    D.shelf(-2.2, -1.15, 1.35, -3.0, 4, "books"); D.shelf(1.15, 2.2, 1.35, -3.0, 5, "jars");
    D.books(-0.62, 0.74, -1.25, 4, 0.3, 2); D.books(0.85, 0.74, -1.3, 3, -0.2, 6);
    D.papers(0.55, 0.745, -0.95, 6, 0.35, 3); D.papers(-0.3, 0.76, -0.95, 3, 0.25, 8);
    D.oilLamp(-0.92, 0.74, -0.88, 1.0);
    D.candle(0.98, 0.74, -0.85, 0.5); D.candle(1.04, 0.74, -0.92, 0.0, 0.09);
    D.jar(0.32, 0.745, -0.82, 0.45, "#2a2228");
    D.crate(-1.6, 0, -2.3, 0.5, 0.35, 0.4, 0.2); D.books(-1.6, 0.35, -2.3, 5, 0.4, 9);
    D.papers(0.0, 0, 0.3, 6, 1.4, 7);
    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected tick(id: number, f: number) {
    this.winMat.map = skyTex(id === 6 ? "golden" : "day");
    if (id === 6) {
      const openU = ease.back(clamp01((f - (WUCHT - 8)) / 12), 1.8);
      this.shutterL.rotation.y = openU * 1.15;
      this.shutterR.rotation.y = -openU * 1.15;
    } else {
      this.shutterL.rotation.y = 0.2;
      this.shutterR.rotation.y = -0.2;
    }
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    if (id === 6) {
      const hit = f >= WUCHT - LEAD;
      out.places.push(
        personAt("MP6", MP, 0.34, -1.78, {
          mode: "stand",
          expr: hit ? "shock" : "nervous",
          facing: -1,
          look: -0.4,
          blink: !hit && blinkAt(f, 3),
          arms: hit ? ["up", "cheek"] : ["hip", "hip"],
          headTilt: hit ? 10 : Math.round(Math.sin(f * 0.3) * 3),
          light: L,
          seed: 4,
        }),
      );
      contact(out, 0.34, 0, -1.78, 0.56);

      // Emerald stink gusts pouring right through the tall Gothic window onto council table!
      const gustU = clamp01((f - (GESTANK - 6)) / 24);
      const ph = (f % 16) / 16;
      for (let k = 0; k < 3; k++) {
        const gPos = arc3([-0.2 + k * 0.16, 1.98, -2.75], [-0.28 + k * 0.25, 1.2 + k * 0.14, -1.15], 0.18, clamp01(gustU * 1.3 - k * 0.12));
        card(out, `hl6_st_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), gPos[0], gPos[1], gPos[2], 0.48);
      }

      // Blown parchment papers tumbling neatly inside table frame!
      if (hit) {
        const pu = clamp01((f - (WUCHT - LEAD)) / 22);
        const pp = arc3([0.0, 0.79, -1.05], [-0.28, 1.48, -0.95], 0.22, ease.out(pu));
        card(out, "hl6_pap", 320, 220, drawBill("AKTE", "ALARM!", true), pp[0], pp[1], pp[2], 0.36, false, pu * 0.7);
      }
      return out;
    }

    // Shot 8 (warm emergency vote): "18 TAGE!" -> glowing stamped bill + gold coins shower down onto desk!
    const slam = f >= MILLIONEN - LEAD;
    const rush = f >= BEWILLIGT - LEAD;
    out.places.push(
      personAt("MP8", MP_ALT, -0.34, -1.78, {
        mode: "stand",
        expr: slam ? "laugh" : rush ? "grin" : "nervous",
        facing: 1,
        look: 0.2,
        blink: !slam && blinkAt(f, 5),
        arms: slam ? ["up", "up"] : rush ? ["point", "hip"] : ["hip", "hip"],
        light: L,
        seed: 9,
      }),
    );
    contact(out, -0.34, 0, -1.78, 0.56);

    // Official bill cleanly flat ON green blotter (NO hovering face-blocking stamp!)
    flatCard(out, slam ? "hl8_ok" : "hl8_wait", 320, 220,
      drawBill("KANAL-GESETZ", slam ? "GENEHMIGT!" : "3 MIO £", slam),
      0.02, 0.77, -1.25, 0.48, 0.04);

    if (f >= ACHTZEHN - LEAD && !slam) {
      const s = Math.max(0.15, ease.back((f - (ACHTZEHN - LEAD)) / 6, 2.0));
      if (BADGES) card(out, "hl8_18", 320, 220, drawBadge("18 TAGE!", "#ffe24a"), 0.28, 1.58, -1.45, 0.44 * s);
    }

    // Shower of spinning £ gold coins onto green desk blotter on "Millionen" / "Pfund"!
    if (f >= BEWILLIGT - 2) {
      const sp = Math.round(Math.cos(f * 0.26) * 10) / 10;
      for (let k = 0; k < 5; k++) {
        const cu = clamp01((f - (BEWILLIGT - 2 + k * 4)) / 14);
        const cy = 1.95 - (1.06 - (k % 3) * 0.08) * ease.spring(cu, 2.0, 5.5);
        card(out, `hl8_c_${sp}`, 200, 200, drawCoin("£", sp), 0.16 + ((k % 3) - 1) * 0.14, cy, -0.96, 0.22);
      }
      if (slam) {
        const spk = (f >> 1) % 3;
        card(out, `hl8_sp_${spk}`, 160, 160, drawSpark(spk), 0.22, 1.28, -0.95, 0.28, false, f * 0.35);
      }
    }
    return out;
  }
}
