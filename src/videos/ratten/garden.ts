// Moonlit orchard garden (shot 11 — apple tree analogy): deep-blue night sky + stars + moon, lush 3D apple tree,
// shiny red apples arcing down off the canopy to turn into spinning gold 1¢ coins inside the woven basket,
// while a woodcutter's axe swoops in from screen right and bounces away against a bold slamming red X!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { grass, rep } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, card, ease, clamp01, q, LEAD } from "../../lib/room";
import { drawApple, drawAxe, drawCoin, drawRedX, drawSpark } from "./draw";
import { addSky, arc3, fxPool } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S11 = A(11), AEPFEL = beat(11, "Äpfel"), VERKAUFT = beat(11, "verkauft"), FAELLT = beat(11, "fällt"), BAUM = beat(11, "Baum");

const CAMS: Record<number, ShotCam> = {
  11: {
    keys: [
      { f: S11, pos: [-0.2, 1.55, 3.85], look: [0.0, 1.48, -1.6], fov: 46 },
      { f: AEPFEL - 4, dur: 14, pos: [0.05, 1.5, 3.6], look: [0.02, 1.42, -1.6], fov: 46 },
      { f: FAELLT - 6, dur: 12, pos: [0.1, 1.46, 3.55], look: [0.02, 1.38, -1.6], fov: 47 },
    ],
    creep: 0.0008,
    punch: [VERKAUFT, BAUM],
    kicks: [FAELLT],
    cInf: [5, 5.5, 6],
  },
};
export const gardenCam = camOf(CAMS, PSHOTS);
export const gardenDof = dofOf(CAMS);

export class GardenWorld extends RoomWorld {
  constructor(_kit: Kit) {
    super(gardenCam, PSHOTS);
    this.seedSun(11, 125, 32);
    this.dust = false;

    const R = this.root, gnd = new Batch(), props = new Batch();
    addSky(R, "night", -18, 40, 24);

    const M = {
      grass: lam("rtGdGrass", () => ({ map: rep(grass(), 6, 6) })),
      bark: lam("rtGdBark", () => ({ color: "#7d4f32" })),
      leaf1: lam("rtGdLeaf1", () => ({ color: "#4d9845" })),
      leaf2: lam("rtGdLeaf2", () => ({ color: "#68b552" })),
      apple: lam("rtGdApple", () => ({ color: "#e53d34" })),
      fence: lam("rtGdFence", () => ({ color: "#f1e8d4" })),
      basket: lam("rtGdBasket", () => ({ color: "#b67e43" })),
    };

    gnd.add(quad(V(-10, 0, 6), V(10, 0, 6), V(10, 0, -14), V(-10, 0, -14), 1, 1), M.grass);
    props.add(boxGeo(V(-6, 0.35, -3.55), V(6, 0.45, -3.48)), M.fence);
    props.add(boxGeo(V(-6, 0.9, -3.55), V(6, 1.0, -3.48)), M.fence);
    for (let x = -5.4; x <= 5.4; x += 0.36) {
      props.add(boxGeo(V(x - 0.06, 0, -3.52), V(x + 0.06, 1.15, -3.46)), M.fence);
    }

    const trunk = new THREE.CylinderGeometry(0.18, 0.28, 1.65, 14);
    trunk.translate(0, 0.82, -1.6);
    props.add(trunk, M.bark);
    for (const [dx, dy, dz, r, m] of [
      [0, 2.25, 0, 0.88, M.leaf1],
      [-0.58, 1.98, 0.15, 0.62, M.leaf2],
      [0.62, 2.04, -0.1, 0.64, M.leaf2],
      [-0.18, 2.65, -0.12, 0.6, M.leaf1],
      [0.25, 2.58, 0.16, 0.56, M.leaf2],
    ] as const) {
      const crown = new THREE.IcosahedronGeometry(r, 2);
      crown.translate(dx, dy, -1.6 + dz);
      props.add(crown, m);
    }
    for (const [ax, ay, az] of [
      [-0.55, 1.95, 0.62], [0.45, 2.15, 0.65], [-0.1, 2.48, 0.72], [0.65, 1.85, 0.45],
      [-0.78, 2.12, 0.32], [0.18, 1.82, 0.72], [0.35, 2.52, 0.48],
    ]) {
      const ap = new THREE.SphereGeometry(0.095, 12, 10);
      ap.translate(ax, ay, -1.6 + az);
      props.add(ap, M.apple);
    }

    const bsk = new THREE.CylinderGeometry(0.28, 0.22, 0.34, 16);
    bsk.translate(-0.55, 0.17, -1.15);
    props.add(bsk, M.basket);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.5, 0.82) }));
    lantern.position.set(1.1, 1.75, -1.6);
    lantern.layers.set(NOINK);
    R.add(lantern);
    props.add(boxGeo(V(1.06, 0, -1.64), V(1.14, 1.68, -1.56)), M.bark);

    gnd.build(R, false);
    props.build(R, true);
  }

  protected stage(_id: number, f: number, _light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    card(out, "pool|gd", 256, 256, fxPool(0.45), 0.1, 1.9, -1.4, 2.4, true);

    // Three apples fall smoothly in arcs off the canopy & morph into spinning 1¢ coins inside basket!
    if (f >= AEPFEL - 6) {
      const starts: [number, number, number][] = [[-0.55, 1.9, -0.95], [-0.25, 2.1, -0.95], [0.1, 1.85, -0.95]];
      starts.forEach((st, i) => {
        const u = clamp01((f - (AEPFEL - 4 + i * 5)) / 14);
        const pos = arc3(st, [-0.68 + i * 0.14, 0.42, -0.95], 0.22, ease.out(u));
        if (u < 0.72) {
          card(out, "gd_ap", 160, 160, drawApple, pos[0], pos[1], pos[2], 0.24, false, u * 1.6);
        } else {
          const sp = Math.round(Math.cos((f + i) * 0.25) * 10) / 10;
          card(out, `gd_c_${sp}`, 200, 200, drawCoin("1¢", sp), pos[0], pos[1], pos[2], 0.26);
        }
      });
      if (f >= VERKAUFT - 2 && f < VERKAUFT + 12) {
        const sp = (f >> 1) % 3;
        card(out, `gd_sp_${sp}`, 160, 160, drawSpark(sp), -0.55, 0.58, -0.9, 0.28, false, f * 0.35);
      }
    }

    // Axe enters swooping from screen right toward tree trunk, gets BLOCKED by bold slamming red X & rebounds!
    const axeIn = clamp01((f - (FAELLT - 10)) / 10);
    if (axeIn > 0.01) {
      const hit = f >= FAELLT - LEAD;
      const bounce = hit ? ease.out(clamp01((f - (FAELLT - LEAD)) / 12)) * 0.32 : 0;
      const ax = 1.05 - 0.65 * ease.out(axeIn) + bounce;
      const arot = hit ? bounce * 1.4 : -0.4 + 0.5 * axeIn;
      card(out, "gd_axe", 220, 220, drawAxe, ax, 0.96 + bounce * 0.15, -0.95, 0.46, false, arot);
      if (hit) {
        const xs = Math.max(0.15, ease.back((f - (FAELLT - LEAD)) / 6, 2.2));
        card(out, "gd_redx", 240, 240, drawRedX, 0.46, 0.98, -0.9, 0.52 * xs, false, 0.06 * Math.sin(f / 5));
      }
    }
    return out;
  }
}
