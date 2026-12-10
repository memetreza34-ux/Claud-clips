// Wooden Thames river dock / wharf (shot 2 — "Im Sommer 1858"): timber jetty planks, wooden barrels,
// overflowing wooden waste chute pouring trash & brown sludge straight into the Thames as "1858" pops!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { ctex, planks, rep } from "../pigeon/paint";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CITIZEN, BADGES, drawBadge, drawBubble, drawBucket, drawPuff } from "./draw";
import { addSky, arc3, skyTex, thamesWaterTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S2 = A(2), Y1858 = beat(2, "1858"), KIPPT = beat(2, "kippt"), MUELL = beat(2, "Müll");

const CAMS: Record<number, ShotCam> = {
  2: {
    keys: [
      { f: S2, pos: [-0.28, 1.56, 2.6], look: [0.05, 1.06, -1.2], fov: 46 },
      { f: KIPPT - 6, dur: 14, pos: [-0.08, 1.5, 2.28], look: [0.04, 1.04, -1.2], fov: 46 },
      { f: MUELL - 6, dur: 12, pos: [0.06, 1.44, 2.02], look: [0.04, 0.96, -1.15], fov: 45 },
    ],
    creep: 0.0009,
    punch: [Y1858, MUELL],
    kicks: [MUELL],
    cInf: [5, 5.5, 6.5],
  },
};
export const dockCam = camOf(CAMS, PSHOTS);
export const dockDof = dofOf(CAMS);

const yearSignTex = () =>
  ctex("gsDockSign", 256, 128, (g) => {
    g.fillStyle = "#f4e8c4";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#4d3222";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 246, 118);
    g.fillStyle = "#2b2028";
    g.font = "bold 30px Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("LONDON 1858", 128, 66);
  });

export class DockWorld extends RoomWorld {
  private skyMat: THREE.MeshBasicMaterial;
  private waterTex: THREE.Texture;

  constructor(_kit: Kit) {
    super(dockCam, PSHOTS);
    this.seedSun(2, 130, 32);
    this.dust = false;

    const R = this.root, gnd = new Batch(), props = new Batch();
    this.skyMat = addSky(R, "day", -22, 48, 28);
    this.waterTex = rep(thamesWaterTex(), 3, 4);

    const M = {
      water: lam("gsDkWat", () => ({ map: this.waterTex })),
      wood: lam("gsDkWood", () => ({ map: rep(planks(), 3, 2) })),
      woodD: lam("gsDkWoodD", () => ({ color: "#684226" })),
      crate: lam("gsDkCr", () => ({ color: "#9c6838" })),
      sign: lam("gsDkSign", () => ({ map: yearSignTex() })),
      brick: lam("gsDkBrick", () => ({ color: "#8a5646" })),
    };

    gnd.add(quad(V(-9, 0.14, 4), V(9, 0.14, 4), V(9, 0.14, -1.2), V(-9, 0.14, -1.2), 1, 1), M.water);
    props.add(boxGeo(V(-5.5, 0.0, -4.5), V(5.5, 0.65, -0.95)), M.wood);
    for (const px of [-2.0, -0.6, 0.8, 2.0]) {
      const pile = new THREE.CylinderGeometry(0.11, 0.12, 0.95, 10);
      pile.translate(px, 0.42, -0.98);
      props.add(pile, M.woodD);
    }

    // Wooden sign board cleanly centered right on dock + crates far from camera ray
    props.add(boxGeo(V(0.11, 0.65, -2.85), V(0.19, 2.25, -2.75)), M.woodD);
    props.add(boxGeo(V(-0.34, 1.65, -2.78), V(0.64, 2.15, -2.7)), M.sign);
    props.add(boxGeo(V(0.85, 0.65, -2.2), V(1.55, 1.25, -1.5)), M.crate);
    props.add(boxGeo(V(1.4, 0.65, -2.6), V(2.05, 1.55, -1.9)), M.crate);

    // Background brick warehouse block leaving sunny sky visible above
    props.add(boxGeo(V(-5.2, 0.65, -7.2), V(5.2, 2.8, -4.6)), M.brick);

    const dg = new Batch();
    const D = dress(props, dg, R);
    // a working dock: barrels, sacks, rope, a lamp, a lit warehouse, rubbish in the water
    D.barrel(-1.25, 0.65, -2.3); D.barrel(-1.65, 0.65, -2.05, 0.95); D.barrel(-1.45, 1.27, -2.2, 0.9);
    D.sack(-0.95, 0.65, -2.85); D.sack(-1.2, 0.65, -3.1, 1.1, 0.8); D.sack(-0.75, 0.65, -3.2, 0.9, 2.1);
    D.crate(1.2, 1.25, -2.25, 0.45, 0.35, 0.4, 0.3);
    D.rope(0.45, 0.65, -1.2, 0.8);
    D.bucket(0.25, 0.65, -1.55);
    D.gasLamp(-1.05, 0.65, -1.15, 2.0, 1.8);
    D.rat(0.6, 0.65, -2.0, 2.5);
    D.barrel(-0.6, 0.08, 0.2, 0.8, true, 1.0); D.crate(1.0, 0.05, 0.6, 0.4, 0.25, 0.35, 0.8); D.bottle(0.3, 0.1, 0.9, 3);
    for (const [i, x] of [-2.4, -1.2, 0.0, 1.2, 2.4].entries()) { D.window(x, 1.0, -4.58, 0.5, 0.7, i % 2 === 0); D.window(x, 1.95, -4.58, 0.5, 0.6, i === 3); }
    dg.build(R, false);
    gnd.build(R, false);
    props.build(R, true);
  }

  protected tick(_id: number, f: number) {
    this.skyMat.map = skyTex("day");
    this.waterTex.offset.x = -(f * 0.014) % 1;
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    const tip = f >= KIPPT - LEAD;
    const dump = f >= MUELL - LEAD;
    out.places.push(
      personAt("CIT2", CITIZEN, -0.35, -1.75, {
        mode: "stand",
        expr: dump ? "grin" : "neutral",
        facing: 1,
        look: 0.45,
        blink: blinkAt(f, 5),
        arms: tip ? ["reach", "hip"] : ["hip", "hip"],
        tilt: tip ? 10 : 0,
        light: L,
        seed: 5,
      }),
    );
    contact(out, -0.35, 0.65, -1.75, 0.54);

    // Held/tilted waste bucket by citizen + splatting brown sludge falling in arc into Thames!
    const tiltAng = tip ? -0.85 * ease.back((f - (KIPPT - LEAD)) / 10, 1.6) : 0.1 * Math.sin(f * 0.25);
    card(out, "dk_buck", 260, 260, drawBucket("MÜLL", "#6c5234"), 0.08, 1.18, -1.35, 0.44, false, tiltAng);

    if (f >= KIPPT - 4) {
      for (let k = 0; k < 4; k++) {
        const u = ((f - (KIPPT - 4) + k * 5) % 20) / 20;
        const pos = arc3([0.16, 1.08, -1.25], [0.48 + k * 0.08, 0.22, -0.78], 0.14, u);
        card(out, `dk_sp_${k % 2}`, 200, 140, drawPuff(k + (f >> 2), "#7c603c"), pos[0], pos[1], pos[2], 0.34, false, u * 1.4);
      }
    }

    const bx = Math.abs(Math.sin(f * 0.25)) * 0.12;
    card(out, "dk_bub1", 220, 200, drawBubble(f >> 2, true), 0.56, 0.24 + bx, -0.68, 0.34);

    if (f >= Y1858 - LEAD) {
      const s = Math.max(0.15, ease.back((f - (Y1858 - LEAD)) / 7, 2.2));
      if (BADGES) card(out, "dk_1858", 320, 220, drawBadge("1858!", "#ffe24a"), -0.34, 2.1, -1.7, 0.46 * s);
    }
    return out;
  }
}
