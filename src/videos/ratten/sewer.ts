// Underground 1902 brick sewer tunnel (shot 3): warm curved brick vault, arched masonry ribs, flowing blue water channel,
// paved rat walkways, plush crimson hotel carpet, swinging "KEINE KATZEN" sign, descending "5 ★ HOTEL" brass plaque,
// hanging warm tunnel bulb and bouncing happy rats living in luxury.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { ctex, rep } from "../pigeon/paint";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, card, ease, clamp01, LEAD } from "../../lib/room";
import { drawBadge, drawCoin, drawHotelSign, drawMug, drawNoCats, drawRat, drawSpark } from "./draw";
import { addPendant, arc3, fxPool, sewerBrickTex, sewerWaterTex } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S3 = A(3), RATTEN = beat(3, "Ratten"), HOTEL = beat(3, "Luxushotel"), OHNE = beat(3, "ohne"), KATZEN = beat(3, "Katzen");

const CAMS: Record<number, ShotCam> = {
  3: {
    keys: [
      { f: S3, pos: [-0.2, 1.28, 2.55], look: [0.0, 0.98, -1.6], fov: 48 },
      { f: HOTEL - 8, dur: 14, pos: [0.1, 1.24, 2.38], look: [0.0, 1.02, -1.6], fov: 48 },
      { f: KATZEN - 8, dur: 12, pos: [0.0, 1.22, 2.28], look: [0.0, 1.0, -1.5], fov: 48 },
    ],
    creep: 0.001,
    punch: [HOTEL, KATZEN],
    kicks: [HOTEL],
    cInf: [5, 6, 6],
  },
};
export const sewerCam = camOf(CAMS, PSHOTS);
export const sewerDof = dofOf(CAMS);

const carpetTex = () =>
  ctex("rtSwCarpet", 256, 256, (g) => {
    g.fillStyle = "#b82d32";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#f2c84a";
    g.lineWidth = 14;
    g.strokeRect(18, 18, 220, 220);
  });

export class SewerWorld extends RoomWorld {
  private waterTex: THREE.Texture;

  constructor(_kit: Kit) {
    super(sewerCam, PSHOTS);
    this.seedSun(3, 125, 32);

    const R = this.root, arch = new Batch(), things = new Batch();
    this.waterTex = rep(sewerWaterTex(), 2, 10);

    const M = {
      brick: lam("rtSwBrick", () => ({ map: rep(sewerBrickTex(), 4, 4), side: THREE.BackSide })),
      rib: lam("rtSwRib", () => ({ color: "#5e3e38" })),
      walk: lam("rtSwWalk", () => ({ color: "#cbb796" })),
      carpet: lam("rtSwCarpet", () => ({ map: carpetTex() })),
      water: lam("rtSwWater", () => ({ map: this.waterTex })),
      pipe: lam("rtSwPipe", () => ({ color: "#4e6d7e" })),
      brass: lam("rtSwBrass", () => ({ color: "#e5b642" })),
    };

    // Cylindrical curved brick tunnel ceiling & walls along Z (-14..4)
    const cyl = new THREE.CylinderGeometry(2.35, 2.35, 18, 24, 1, true, -Math.PI * 0.55, Math.PI * 1.1);
    cyl.rotateZ(Math.PI / 2);
    cyl.rotateY(Math.PI / 2);
    cyl.translate(0, 1.05, -5);
    arch.add(cyl, M.brick);

    // Brick arch ribs + brass lanterns every 3 m for strong foreground/mid/far depth
    for (const rz of [0.2, -2.5, -5.2, -7.9, -10.6]) {
      const rib = new THREE.TorusGeometry(2.26, 0.08, 8, 22, Math.PI);
      rib.translate(0, 1.05, rz);
      things.add(rib, M.rib);
    }

    // Back dark curve cap so far end reads warm & cozy
    const farCap = new THREE.CircleGeometry(2.4, 24);
    farCap.translate(0, 1.05, -13.8);
    arch.add(farCap, M.rib);

    // Central flowing water canal + left/right raised dry brick walkways
    arch.add(quad(V(-0.62, 0.04, 4), V(0.62, 0.04, 4), V(0.62, 0.04, -14), V(-0.62, 0.04, -14), 1, 1), M.water);
    things.add(boxGeo(V(-2.4, 0, -14), V(-0.62, 0.34, 4)), M.walk);
    things.add(boxGeo(V(0.62, 0, -14), V(2.4, 0.34, 4)), M.walk);

    // Plush red hotel rug on the right walkway + tiny brass side pipes on wall
    things.add(boxGeo(V(0.7, 0.34, -2.2), V(1.48, 0.37, -0.6)), M.carpet);
    things.add(boxGeo(V(-1.45, 0.34, -2.0), V(-0.7, 0.37, -0.8)), M.carpet);
    for (const sx of [-1.75, 1.75]) {
      const pGeo = new THREE.CylinderGeometry(0.08, 0.08, 16, 12);
      pGeo.rotateX(Math.PI / 2);
      pGeo.translate(sx, 1.15, -5);
      things.add(pGeo, M.pipe);
    }

    addPendant(things, R, 0, 2.38, -1.65, "#d89c2e", 3.3);
    addPendant(things, R, 0, 2.38, -5.2, "#d89c2e", 3.3);

    arch.build(R, false);
    things.build(R, true);
  }

  protected tick(_id: number, f: number) {
    // Scroll flowing sewer water toward camera continuously
    this.waterTex.offset.y = -(f * 0.022) % 1;
  }

  protected stage(_id: number, f: number, _light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    card(out, "pool|sw", 256, 256, fxPool(0.42), 0, 1.8, -1.65, 2.2, true);

    // Animated bouncing hotel rats cheering & hopping on both brick walkways!
    const bounceL = Math.abs(Math.sin(f * 0.28)) * 0.14;
    const bounceR = Math.abs(Math.sin(f * 0.28 + 1.6)) * 0.14;
    const stride = Math.round(Math.sin(f * 0.35) * 14);
    const intro = Math.max(0.15, ease.back((f - (S3 - 2)) / 10, 1.7));

    card(
      out,
      `sw_rat1_${stride}`,
      320,
      240,
      drawRat({ tail: "curly", pose: "stand", expr: "smug", coin: true, stride }),
      -0.64,
      0.48 + (f >= RATTEN - LEAD ? bounceL : 0),
      -1.35,
      0.44 * intro,
    );
    card(
      out,
      `sw_rat2_${stride}`,
      320,
      240,
      drawRat({ tail: "curly", pose: "scurry", expr: "smug", stride: -stride }),
      0.66,
      0.48 + (f >= RATTEN - LEAD ? bounceR : 0),
      -1.45,
      0.44 * intro,
    );
    card(
      out,
      "sw_rat_crown",
      320,
      240,
      drawRat({ tail: "curly", pose: "stand", expr: "smug", crown: true }),
      0.66,
      0.5 + Math.abs(Math.sin(f * 0.22)) * 0.08,
      -2.3,
      0.44,
    );

    // Floating cozy mug & bobbing gold coins in mid-tunnel
    const mugPos = arc3([-0.7, 0.85, -1.1], [-0.7, 0.96, -1.1], 0.06, 0.5 + 0.5 * Math.sin(f * 0.18));
    card(out, "sw_mug", 160, 160, drawMug, mugPos[0], mugPos[1], mugPos[2], 0.22, false, 0.1 * Math.sin(f * 0.15));
    const cSpin = Math.round(Math.cos(f * 0.2) * 10) / 10;
    card(out, `sw_coin_${cSpin}`, 200, 200, drawCoin("1¢", cSpin), -1.15, 0.95 + bounceL * 0.5, -1.8, 0.22);

    // "5 ★ HOTEL" brass plaque drops down from tunnel ceiling with spring overshoot on "Luxushotel"
    if (f >= HOTEL - 6) {
      const hu = ease.spring((f - (HOTEL - 6)) / 18, 2.2, 5.5);
      const hy = 2.45 - 0.72 * hu;
      card(out, "sw_hotel", 360, 200, drawHotelSign, 0.0, hy, -1.75, 0.84, false, 0.04 * Math.sin(f / 8));
      const spK = (f >> 1) % 3;
      card(out, `sw_sp1_${spK}`, 160, 160, drawSpark(spK), -0.48, hy + 0.14, -1.65, 0.2, false, f * 0.2);
      card(out, `sw_sp2_${spK}`, 160, 160, drawSpark(spK + 1), 0.48, hy - 0.1, -1.65, 0.18, false, -f * 0.2);
    }

    // Swinging "KEINE KATZEN" sign pops & swings on "ohne" / "Katzen"
    if (f >= OHNE - LEAD) {
      const ks = Math.max(0.15, ease.back((f - (OHNE - LEAD)) / 7, 2.2));
      const swing = Math.sin((f - (KATZEN - LEAD)) * 0.22) * 0.16;
      card(out, "sw_nocats", 240, 240, drawNoCats, 0.44, 1.12, -1.45, 0.42 * ks, false, swing);
      if (f >= KATZEN - LEAD) {
        card(out, "sw_boom", 320, 220, drawBadge("LUXUS!", "#ffe24a"), -0.44, 1.15, -1.45, 0.38 * ks, false, -0.08);
      }
    }

    return out;
  }
}
