// Victorian Bazalgette curved brick interceptor sewer tunnel (shot 12 — "Ingenieur Bazalgette gräbt..."):
// Deep masonry ribs, warm lantern pools along perspective arches, rushing blue diverted river water (`waterTex.offset.y`),
// iron railing, Bazalgette directing & Worker swinging pickaxe with flying spark bursts — zero floating mugs!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { rep } from "../pigeon/paint";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, personAt, contact, card, ease, q, blinkAt, LEAD } from "../../lib/room";
import { ENGINEER, WORKER, BADGES, drawBadge, drawPuff, drawSpark } from "./draw";
import { addPendant, arc3, cleanWaterTex, fxPool, sewerBrickTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S12 = A(12), BAZ = beat(12, "Bazalgette"), GRAEBT = beat(12, "gräbt"), TUNNEL = beat(12, "Backsteintunnel"), WEG = beat(12, "weg");

const CAMS: Record<number, ShotCam> = {
  12: {
    keys: [
      { f: S12, pos: [-0.12, 1.44, 3.08], look: [0.0, 1.12, -1.7], fov: 50 },
      { f: TUNNEL - 8, dur: 14, pos: [-0.03, 1.4, 2.88], look: [0.0, 1.12, -1.75], fov: 50 },
      { f: WEG - 10, dur: 12, pos: [0.03, 1.38, 2.74], look: [0.0, 1.12, -1.75], fov: 50 },
    ],
    creep: 0.001,
    punch: [TUNNEL, WEG],
    kicks: [GRAEBT, TUNNEL],
    cInf: [5.5, 6.5, 7],
  },
};
export const sewerCam = camOf(CAMS, PSHOTS);
export const sewerDof = dofOf(CAMS);

export class SewerWorld extends RoomWorld {
  private waterTex: THREE.Texture;

  constructor(_kit: Kit) {
    super(sewerCam, PSHOTS);
    this.seedSun(12, 126, 32);

    const R = this.root, arch = new Batch(), things = new Batch();
    this.waterTex = rep(cleanWaterTex(), 2, 10);

    const M = {
      brick: lam("gsSwBrk", () => ({ map: rep(sewerBrickTex(), 4, 4), side: THREE.BackSide })),
      rib: lam("gsSwRib", () => ({ color: "#5e3e38" })),
      walk: lam("gsSwWk", () => ({ color: "#cbb796" })),
      water: lam("gsSwWat", () => ({ map: this.waterTex })),
      rail: lam("gsSwRl", () => ({ color: "#343a44" })),
    };

    const cyl = new THREE.CylinderGeometry(2.45, 2.45, 18, 24, 1, true, -Math.PI * 0.55, Math.PI * 1.1);
    cyl.rotateZ(Math.PI / 2);
    cyl.rotateY(Math.PI / 2);
    cyl.translate(0, 1.1, -5);
    arch.add(cyl, M.brick);

    for (const rz of [0.2, -2.4, -5.0, -7.6, -10.2]) {
      const rib = new THREE.TorusGeometry(2.36, 0.09, 8, 22, Math.PI);
      rib.translate(0, 1.1, rz);
      things.add(rib, M.rib);
    }

    const farCap = new THREE.CircleGeometry(2.5, 24);
    farCap.translate(0, 1.1, -13.8);
    arch.add(farCap, M.rib);

    // Central flowing diverted channel + raised brick walkways
    arch.add(quad(V(-0.50, 0.05, 4), V(0.50, 0.05, 4), V(0.50, 0.05, -14), V(-0.50, 0.05, -14), 1, 1), M.water);
    things.add(boxGeo(V(-2.4, 0, -14), V(-0.50, 0.34, 4)), M.walk);
    things.add(boxGeo(V(0.50, 0, -14), V(2.4, 0.34, 4)), M.walk);

    // Raised stone curbs along the flowing water channel (keeps legs unoccluded)
    things.add(boxGeo(V(-0.56, 0.34, -12), V(-0.48, 0.44, 3)), M.rail);
    things.add(boxGeo(V(0.48, 0.34, -12), V(0.56, 0.44, 3)), M.rail);

    addPendant(things, R, 0, 2.45, -1.65, "#d89c2e", 3.4);
    addPendant(things, R, 0, 2.45, -5.0, "#d89c2e", 3.4);

    const dg = new Batch();
    const D = dress(things, dg, R);
    // the new tunnel under construction: pipes on the walls, lanterns, tools, barrels, rats on the ledges
    D.pipe([-2.0, 1.25, 3], [-2.0, 1.25, -12], 0.09, "#6a5a50"); D.pipe([2.05, 0.95, 3], [2.05, 0.95, -12], 0.07, "#5a6a70");
    for (const z of [-0.6, -3.6, -6.6]) { D.lantern(-1.5, 0.34, z, 0.9); D.lantern(1.45, 0.34, z - 1.4, 0.9); }
    D.broom(-1.3, 0.34, -2.6, 0.25); D.broom(1.25, 0.34, -2.2, -0.2);
    D.bucket(-1.1, 0.34, -1.2); D.barrel(1.4, 0.34, -3.0, 0.9); D.crate(-1.55, 0.34, -4.2, 0.5, 0.35, 0.45, 0.3);
    D.rope(1.2, 0.34, -0.9, 0.7);
    D.rat(-0.95, 0.34, -0.3, 0.5); D.rat(1.05, 0.34, -1.0, 2.6, 0.9); D.rat(-1.2, 0.34, -3.2, 1.2, 0.8);
    dg.build(R, false);
    arch.build(R, false);
    things.build(R, true);
  }

  protected tick(_id: number, f: number) {
    this.waterTex.offset.y = -(f * 0.025) % 1;
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);
    card(out, "pool|sw", 256, 256, fxPool(0.38), 0, 1.9, -1.65, 2.2, true);

    const strike = ((f - (GRAEBT - 4)) % 18) < 9;
    const done = f >= WEG - LEAD;
    out.places.push(
      personAt("ENG12", ENGINEER, -0.62, -1.72, {
        mode: "stand",
        expr: done ? "laugh" : f >= BAZ - LEAD ? "grin" : "smile",
        facing: 1,
        look: 0.5,
        blink: blinkAt(f, 3),
        arms: ["hip", "point"],
        light: L,
        seed: 8,
      }),
    );
    out.places.push(
      personAt("WRK12", WORKER, 0.62, -1.62, {
        mode: "stand",
        expr: strike ? "grin" : "neutral",
        facing: -1,
        look: -0.4,
        blink: blinkAt(f, 9),
        prop: ["hammer", strike ? 0.92 : 0.45],
        light: L,
        seed: 11,
      }),
    );
    contact(out, -0.62, 0.34, -1.72, 0.52);
    contact(out, 0.62, 0.34, -1.62, 0.52);

    // Sparks fly cleanly off hammer swing + dust puff!
    if (f >= GRAEBT - LEAD && strike) {
      const sp = (f >> 1) % 3;
      card(out, `sw_sp_${sp}`, 160, 160, drawSpark(sp), 0.92, 1.18, -1.42, 0.28, false, f * 0.4);
      const du = ((f - (GRAEBT - LEAD)) % 18) / 9;
      const dp = arc3([0.9, 1.12, -1.42], [0.64, 1.38, -1.35], 0.14, du);
      card(out, `sw_pf_${f % 2}`, 200, 140, drawPuff(f % 4), dp[0], dp[1], dp[2], 0.26);
    }

    if (f >= TUNNEL - LEAD) {
      const s = Math.max(0.15, ease.back((f - (TUNNEL - LEAD)) / 7, 2.2));
      if (BADGES) card(out, "sw_bg", 320, 220, drawBadge(done ? "WEIT WEG!" : "82 MEILEN!", "#ffe24a"), 0.0, 2.02, -1.65, 0.54 * s);
    }
    return out;
  }
}
